import { supabase } from "./supabase";

// The Discord bot, from the app's side.
//
// Settings the owner changes (channels, ping, times) are written straight to the
// tables under RLS, like every other setting. Anything that has to talk to
// Discord itself (connect, list channels, status, test message, post now,
// managed role, disconnect) goes through /api/discord/* with the session token,
// and the server checks ownership again before it touches the bot token.

export type ChannelKind = "schedule" | "updates" | "reminders";

export interface DiscordLink {
  team_id: string;
  guild_id: string;
  guild_name: string | null;
  ping_mode: "members" | "role";
  ping_role_id: string | null;
  managed_role: boolean;
  created_at: string;
}
export interface DiscordChannel {
  team_id: string;
  kind: ChannelKind;
  channel_id: string;
}
export interface DiscordSchedule {
  team_id: string;
  /** The Monday the scheduled post last announced. The server owns it. */
  last_post_week: string | null;
  post_enabled: boolean;
  post_dow: number;
  post_at: string;
  nudge_enabled: boolean;
  nudge_dow: number;
  nudge_at: string;
  nudge_mode: "channel" | "dm" | "both";
  updates_enabled: boolean;
  updates_mode: "channel" | "dm" | "both";
  same_day_enabled: boolean;
  same_day_hours: number;
  same_day_mode: "channel" | "dm" | "both";
}
export interface DiscordLogRow {
  id: number;
  kind: "week_post" | "update" | "reminder" | "nudge" | "test" | "link" | "cleanup";
  summary: string;
  ok: boolean;
  detail: string | null;
  at: string;
}
/** One session as the queued message describes it. */
export interface PendingSnap {
  title: string;
  opponent: string | null;
  date: string;
  start_hour: number;
  end_hour: number;
  color: string;
}
/** A change message waiting its two minutes. The owner can send or drop it. */
export interface DiscordPending {
  id: number;
  kind: "new" | "changed" | "cancelled";
  event_id: string;
  payload: { before?: PendingSnap; after?: PendingSnap };
  send_after: string;
  attempts: number;
  last_error: string | null;
}
export interface DiscordState {
  link: DiscordLink | null;
  channels: DiscordChannel[];
  schedule: DiscordSchedule | null;
  log: DiscordLogRow[];
  pending: DiscordPending[];
}

export interface PickerChannel {
  id: string;
  name: string;
  canPost: boolean;
  canPin: boolean;
  taken: boolean;
  mine: ChannelKind | null;
}
export interface StatusCheck {
  ok: boolean;
  label: string;
  fix?: string;
}
export interface PickerRole {
  id: string;
  name: string;
  color: number;
}

export async function fetchDiscordState(teamId: string): Promise<DiscordState> {
  const [link, channels, schedule, log, pending] = await Promise.all([
    supabase.from("discord_links").select("*").eq("team_id", teamId).maybeSingle(),
    supabase.from("discord_channels").select("*").eq("team_id", teamId),
    supabase.from("discord_schedules").select("*").eq("team_id", teamId).maybeSingle(),
    // Enough to fill the card and scroll back through the week; the table keeps 150 (0027).
    supabase.from("discord_log").select("*").eq("team_id", teamId).order("at", { ascending: false }).limit(60),
    supabase.from("discord_outbox").select("id,kind,event_id,payload,send_after,attempts,last_error").eq("team_id", teamId).is("sent_at", null).order("send_after"),
  ]);
  for (const r of [link, channels, schedule, log, pending]) if (r.error) throw r.error;
  return {
    link: (link.data as DiscordLink | null) ?? null,
    channels: (channels.data ?? []) as DiscordChannel[],
    schedule: (schedule.data as DiscordSchedule | null) ?? null,
    log: (log.data ?? []) as DiscordLogRow[],
    pending: (pending.data ?? []) as DiscordPending[],
  };
}

/** Is the bot connected for this team? One small read; members may run it. */
export async function isDiscordConnected(teamId: string): Promise<boolean> {
  const { data, error } = await supabase.from("discord_links").select("team_id").eq("team_id", teamId).maybeSingle();
  if (error) throw error;
  return data !== null;
}

// --- Straight to the tables (RLS: owner) ---------------------------------------

export async function updateSchedule(teamId: string, patch: Partial<Omit<DiscordSchedule, "team_id">>) {
  const { error } = await supabase.from("discord_schedules").update(patch).eq("team_id", teamId);
  if (error) throw error;
}

// --- Through the server (it holds the bot token) --------------------------------

/** An answer from /api/discord/* that was not ok. The message is already written for people. */
export class DiscordApiError extends Error {}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new DiscordApiError("You are signed out.");
  const res = await fetch(path, {
    ...init,
    headers: { ...(init.headers ?? {}), Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  const body = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new DiscordApiError(body.error ?? `Request failed (${res.status})`);
  return body;
}

/** Sends the owner to Discord to pick a server. Comes back to Settings → Discord. */
export async function startConnect(teamId: string) {
  const { url } = await api<{ url: string }>(`/api/discord/install?team=${teamId}`);
  window.location.assign(url);
}

export function fetchChannels(teamId: string) {
  return api<{ guild: { id: string; name: string | null }; channels: PickerChannel[] }>(`/api/discord/channels?team=${teamId}`);
}

/**
 * Point a message type at a channel, or clear it (not the week plan). The
 * server checks the channel is really in the connected server before saving.
 */
export async function setChannel(teamId: string, kind: ChannelKind, channelId: string | null) {
  await api<{ ok: true }>(`/api/discord/channels?team=${teamId}`, {
    method: "POST",
    body: JSON.stringify({ action: "set", kind, channel_id: channelId }),
  });
}

/**
 * Who gets pinged. A role is checked against the server before it is saved.
 * `removed` names the bot-made role that was deleted because the team moved
 * away from it, if any.
 */
export function setPing(teamId: string, mode: "members" | "role", roleId: string | null) {
  return api<{ ok: true; removed: string | null }>(`/api/discord/roles?team=${teamId}`, {
    method: "POST",
    body: JSON.stringify({ action: "pick", mode, role_id: mode === "role" ? roleId : null }),
  });
}

/** Makes a text channel on the server. Needs Manage Channels on the bot. */
export function createChannel(teamId: string, name: string) {
  return api<{ id: string; name: string }>(`/api/discord/channels?team=${teamId}`, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function fetchStatus(teamId: string) {
  return api<{ checks: StatusCheck[] }>(`/api/discord/status?team=${teamId}`);
}

export function fetchRoles(teamId: string) {
  return api<{ roles: PickerRole[] }>(`/api/discord/roles?team=${teamId}`);
}

export function createManagedRole(teamId: string, name: string) {
  return api<{ role: { id: string; name: string }; given: number; missing: number }>(`/api/discord/roles?team=${teamId}`, {
    method: "POST",
    body: JSON.stringify({ action: "create", name }),
  });
}

export function renameManagedRole(teamId: string, name: string) {
  return api<{ role: { id: string; name: string } }>(`/api/discord/roles?team=${teamId}`, {
    method: "POST",
    body: JSON.stringify({ action: "rename", name }),
  });
}

export function syncManagedRole(teamId: string) {
  return api<{ given: number; missing: number }>(`/api/discord/roles?team=${teamId}`, {
    method: "POST",
    body: JSON.stringify({ action: "sync" }),
  });
}

export function sendTestMessage(teamId: string) {
  return api<{ sent: number; failed: { kind: string; reason: string }[] }>("/api/discord/post", {
    method: "POST",
    body: JSON.stringify({ team: teamId, action: "test" }),
  });
}

/** "Can the bot reach me?" — any signed-in person, their own inbox, no team needed. */
export function sendMyDmTest() {
  return api<{ ok: true }>("/api/discord/post", {
    method: "POST",
    body: JSON.stringify({ action: "my_dm" }),
  });
}

/** Owner-only actions answered with a plain message. */
export function tryAction(teamId: string, action: "nudge_now") {
  return api<{ ok?: boolean; sent?: number | string; missing?: number }>("/api/discord/post", {
    method: "POST",
    body: JSON.stringify({ team: teamId, action }),
  });
}

/** Send the reminder for one session now, to the people who said yes. Owner or coach. The scheduled one is then skipped. */
export function sendReminderNow(teamId: string, eventId: string) {
  return api<{ sent: string; people: number }>("/api/discord/post", {
    method: "POST",
    body: JSON.stringify({ team: teamId, action: "remind", event_id: eventId }),
  });
}

/** Send one waiting change now, or throw it away before anyone sees it. Owner only. */
export function outboxAction(teamId: string, id: number, action: "outbox_send" | "outbox_cancel") {
  return api<{ ok: true; result: string }>("/api/discord/post", {
    method: "POST",
    body: JSON.stringify({ team: teamId, action, outbox_id: id }),
  });
}

/**
 * Post the week now. Which week is the server's call — the same one the
 * schedule would post, so the button and the clock never pull in opposite
 * directions.
 */
export function postWeekNow(teamId: string) {
  return api<{ action: "posted" | "edited" | "unchanged" | "skipped"; detail?: string; week?: number; week_start?: string }>("/api/discord/post", {
    method: "POST",
    body: JSON.stringify({ team: teamId, action: "post" }),
  });
}

/** How many messages the bot still has on record for this team. Owner only; others get 0. */
export async function countBotMessages(teamId: string): Promise<number> {
  const { data, error } = await supabase.rpc("discord_message_count", { team: teamId });
  if (error) throw error;
  return (data as number | null) ?? 0;
}

/**
 * Take down one batch of the messages the bot has posted for this team. The
 * caller keeps going while `remaining` is above zero — a long history cannot
 * be cleared inside one request. `confirm` must be the team's name.
 */
export function wipeBotMessages(teamId: string, confirm: string) {
  return api<{ deleted: number; remaining: number; stopped: string | null }>("/api/discord/post", {
    method: "POST",
    body: JSON.stringify({ team: teamId, action: "wipe", confirm }),
  });
}

export function disconnectDiscord(teamId: string) {
  return api<{ ok: true; left: boolean; remaining: number; leaveError: string | null }>("/api/discord/post", {
    method: "POST",
    body: JSON.stringify({ team: teamId, action: "disconnect" }),
  });
}

/** The channel a message type actually lands in, after inheritance. */
export function effectiveChannel(channels: DiscordChannel[], kind: ChannelKind): { id: string; inherited: boolean } | null {
  const own = channels.find((c) => c.kind === kind);
  if (own) return { id: own.channel_id, inherited: false };
  if (kind === "reminders") {
    const up = effectiveChannel(channels, "updates");
    return up ? { ...up, inherited: true } : null;
  }
  if (kind === "updates") {
    const s = channels.find((c) => c.kind === "schedule");
    return s ? { id: s.channel_id, inherited: true } : null;
  }
  return null;
}

export const DOW_LABELS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** "20:00:00" from Postgres → "20:00" for the picker, and back. */
export const shortTime = (t: string) => t.slice(0, 5);
