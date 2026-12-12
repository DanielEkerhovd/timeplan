import { useState, type ReactNode } from "react";
import { CloseButton, Eyebrow, Modal } from "../components/ui";
import {
  COMMUNITY_DISCORD_URL,
  DiscordIcon,
  SUPPORT_EMBED_URL,
  SUPPORT_URL,
} from "../lib/community";

/**
 * Om appen. Nås frå boksen under merket i sidemenyen, og frå brukarmenyen på mobil.
 *
 * Sida svarer på det folk lurer på, i den rekkefølgja: kva dette gjer, kva boten
 * gjer, kva andre kan sjå om deg, og kven som står bak. Ingen data blir henta her.
 */
export default function AboutPage() {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:-mr-8 lg:overflow-y-auto lg:pr-8">
      <div className="flex w-full max-w-[1240px] flex-col gap-5">
        {/* Toppen: merket stort éin gong, med det appen faktisk gjer ved sida av. */}
        <section className="flex flex-col gap-6 rounded-[20px] bg-surface p-6 shadow-card sm:p-8 lg:flex-row lg:items-center lg:gap-10">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[20px] bg-ink text-bg">
              <svg
                width="34"
                height="34"
                viewBox="0 0 64 64"
                fill="none"
                stroke="currentColor"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M44 22a15 15 0 1 0 3 10h-11" />
              </svg>
            </div>
            <div className="flex min-w-0 flex-col leading-tight">
              <Eyebrow>About</Eyebrow>
              <h1 className="text-[30px] font-extrabold tracking-tight">
                Gatherapp.gg
              </h1>
              <span className="text-[13px] text-muted">
                Planning tool for teams and groups
              </span>
            </div>
          </div>
          <p className="max-w-[480px] text-[15px] leading-relaxed text-muted lg:border-l lg:border-line-soft lg:pl-10">
            Keeps track of when your group is free. Plan scrims, practices,
            meetups or whatever, and share the week on Discord. No signups, no
            ads, no tracking.
          </p>
        </section>

        {/* Same kort som resten av sida: ikon og tittel øvst, fire korte delar under. */}
        <Panel
          icon={
            <Stroke>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </Stroke>
          }
          title="How it works"
        >
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-0">
            <Part
              title="Mark your week"
              text="Set your availability for the week by pressing the blocks when you are free."
            />
            <Part
              title="See the overlap"
              text="Admins get an overview of who is free when, and can plan accordingly."
            />
            <Part
              title="Book it"
              text="Book your scrim, practice or meetup in the app. People join the scheduled event in the app or on Discord."
            />
            <Part
              title="Share it on Discord"
              text="Share a link to the week, or add the bot and let it keep a channel up to date automatically."
            />
          </div>
        </Panel>

        {/* To vegar til Discord, side om side. Boten er valfri, lenka fungerer utan. */}
        <div className="grid gap-3 lg:grid-cols-2">
          <Panel
            icon={
              <Stroke>
                <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
                <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
              </Stroke>
            }
            title="Share a link"
          >
            <p className="text-[13px] leading-relaxed text-muted">
              You don't need the bot. Share a link to the week and everyone can
              see what is planned.
            </p>
            <Line
              label="Turn it on"
              text="The team owner turns on sharing in Settings."
            />
            <Line
              label="Paste it"
              text="Press Share week on Discord to copy the link, and paste it in any channel. Discord shows it as an image of the week."
            />
            <Line
              label="What it shows"
              text="What is booked, who joined, and when the whole team is free. You don't need to log in to open it."
            />
            <Line
              label="Good to know"
              text="Discord keeps its own copy of the image. A new link stops the old one from working, but posts that are already up stay the same."
            />
          </Panel>

          <Panel
            icon={
              <span className="flex text-[#5865F2]">
                <DiscordIcon size={17} />
              </span>
            }
            title="Add the bot"
          >
            <p className="text-[13px] leading-relaxed text-muted">
              Want Discord to stay up to date by itself? Add the bot and it does
              the posting for you.
            </p>
            <Line
              label="The week"
              text="The bot posts the whole week in one message and updates it when something changes. Each new week gets a new post with a ping."
            />
            <Line
              label="Changes"
              text="New, moved or cancelled events get their own message. People can join right from Discord."
            />
            <Line
              label="Reminders"
              text="The bot reminds people who haven't set their availability, and pings everyone who joined before an event starts."
            />
            <Line
              label="Setup"
              text="The team owner connects the bot in Settings. Pick the channels and who gets pinged, then send a test. Type /week on Discord to see the plan."
            />
          </Panel>
        </div>

        {/* Tips mellom Discord-korta og resten. Mjuk, varm mørk flate, same i lys og mørk modus. */}
        <SupportCard />

        <div className="grid gap-3 lg:grid-cols-2">
          {/* Personvern: det folk faktisk lurer på når dei blir lagt til. */}
          <Panel
            icon={
              <Stroke>
                <rect x="4" y="10" width="16" height="11" rx="3" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </Stroke>
            }
            title="What others can see"
          >
            <Line
              label="In your team"
              text="Everyone on the team can see who is free when."
            />
            <Line
              label="On Discord"
              text="Only what is booked and who joined. Your availability stays in the app."
            />
            <Line
              label="On a shared link"
              text="What is booked, who joined, and when the whole team is free. Never who is free when, or anyone's account."
            />
            <Line
              label="The link itself"
              text="The link uses a 14 character code that can't be guessed. The owner can make a new one at any time, and the old one stops working."
            />
            <Line
              label="Your Discord"
              text="We only use your name and avatar. The bot never posts as you and never pings the whole server. You can turn off DMs from the bot in your profile."
            />
          </Panel>

          <Panel
            icon={
              <Stroke>
                <path d="M8 17l-5-5 5-5M16 7l5 5-5 5" />
              </Stroke>
            }
            title="Under the hood"
          >
            <p className="text-[13px] leading-relaxed text-muted">
              Built with well known tools that developers use every day. Only
              your team can see your team's data.
            </p>
            <Line
              label="React"
              text="The app itself, written in TypeScript and built with Vite."
            />
            <Line
              label="Tailwind"
              text="All the styling, in light and dark mode."
            />
            <Line
              label="Supabase"
              text="The database, login with Discord and live updates."
            />
            <Line
              label="Vercel"
              text="Hosting for the app, the share images and the Discord bot."
            />
            <Line
              label="Discord"
              text="Sign in, the bot, and the links that show up as images."
            />
          </Panel>
        </div>


        {/* Kontakt: same hierarki som framsida. Éin mørk knapp, Discord lys ved sida av. */}
        <section className="flex flex-col gap-5 rounded-[20px] bg-surface p-6 shadow-card sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex max-w-[460px] flex-col gap-1.5">
            <h2 className="text-[15px] font-extrabold">Who made it</h2>
            <p className="text-[13px] leading-relaxed text-muted">
              Built by{" "}
              <a
                href="https://danielekerhovd.com/"
                target="_blank"
                rel="noreferrer"
                className="font-extrabold text-ink underline decoration-line underline-offset-2 transition hover:decoration-ink"
              >
                Daniel Ekerhovd
              </a>
              , a frontend developer in Norway. Found a bug, or missing
              something your team needs? Send me a message.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <a
              href="mailto:daniel@webvest.no"
              className="flex h-11 items-center gap-2.5 rounded-full bg-ink px-4 text-[13px] font-bold text-on-ink transition hover:brightness-110"
            >
              <Stroke>
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <path d="M3.5 7l8.5 6 8.5-6" />
              </Stroke>
              daniel@webvest.no
            </a>
            <a
              href={COMMUNITY_DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center gap-2.5 rounded-full border-[1.5px] border-line bg-surface px-4 text-[13px] font-bold transition hover:border-faint"
            >
              <span className="flex text-[#5865F2]">
                <DiscordIcon size={17} />
              </span>
              Join our Discord
            </a>
          </div>
        </section>

        <p className="px-1 pb-2 text-[12px] text-faint">
          Gatherapp.gg · made in Hardanger, Norway
        </p>
      </div>
    </div>
  );
}

/**
 * Tips via Ko-fi. Skjemaet deira blir først lasta når nokon trykkjer på knappen,
 * så sida held seg fri for tredjepartskode og cookies til den som besøkjer vel det sjølv.
 */
function SupportCard() {
  const [open, setOpen] = useState(false);
  return (
    <section className="flex flex-col gap-5 rounded-[20px] bg-[#3a3733] p-6 text-[#f6f5f2] shadow-card sm:p-7 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex max-w-[520px] flex-col gap-1.5">
        <h2 className="text-[15px] font-extrabold">Support the app</h2>
        <p className="text-[13px] leading-relaxed text-[#cfcbc4]">
          Gatherapp.gg is free, with no ads and nothing behind a paywall. If it
          helps your team, you can buy me a coffee. It goes towards running the
          app and keeping it free for everyone.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-11 shrink-0 items-center justify-center gap-2.5 self-start rounded-full bg-[#f6f5f2] px-5 text-[16px] font-bold text-[#1c1b19] transition hover:bg-white lg:self-auto"
      >
        <CoffeeIcon />
        Buy me a coffee
      </button>

      {open && (
        <Modal onClose={() => setOpen(false)} width={460}>
          <div className="flex flex-col gap-4 text-ink">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-surface-2 text-muted">
                  <CoffeeIcon />
                </span>
                <h2 className="text-[15px] font-extrabold">Buy me a coffee</h2>
              </div>
              <CloseButton onClick={() => setOpen(false)} />
            </div>
            {/* Ko-fi blir først lasta her, når modalen er open. Høgda passar skjermen, så modalen sjølv ikkje treng å rulle. */}
            <iframe
              src={SUPPORT_EMBED_URL}
              title="Tip Gatherapp.gg on Ko-fi"
              className="h-[min(640px,70vh)] w-full rounded-[14px] border border-line-soft bg-white"
            />
            <p className="text-[12px] text-faint">
              Form not showing?{" "}
              <a
                href={SUPPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-muted underline decoration-line underline-offset-2 hover:text-ink"
              >
                Open it on Ko-fi
              </a>
            </p>
          </div>
        </Modal>
      )}
    </section>
  );
}

function CoffeeIcon() {
  return (
    <Stroke>
      <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z" />
      <path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17" />
      <path d="M8 3v3M12 3v3" />
    </Stroke>
  );
}

/** Ein del av «How it works». Same skrift som Line, men ståande, så fire får plass i breidda. */
function Part({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col gap-1 border-line-soft max-sm:[&:not(:first-child)]:border-t max-sm:[&:not(:first-child)]:pt-3 sm:max-xl:[&:nth-child(n+3)]:border-t sm:max-xl:[&:nth-child(n+3)]:pt-3 xl:px-5 xl:first:pl-0 xl:last:pr-0 xl:[&:not(:first-child)]:border-l">
      <span className="text-[12px] font-extrabold">{title}</span>
      <span className="text-[13px] leading-relaxed text-muted">{text}</span>
    </div>
  );
}

/** Lite strekikon, same storleik og strek som resten av sida. */
function Stroke({ children }: { children: ReactNode }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function Panel({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full flex-col gap-3.5 rounded-[20px] bg-surface p-6 shadow-card">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-surface-2 text-muted">
          {icon}
        </span>
        <h2 className="text-[15px] font-extrabold">{title}</h2>
      </div>
      {children}
    </div>
  );
}

/** En rad med en kort merkelapp til venstre, så øyet finner tilfellet det leter etter. */
function Line({ label, text }: { label: string; text: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-t border-line-soft pt-3 first:border-0 first:pt-0 sm:flex-row sm:gap-4">
      <span className="shrink-0 text-[12px] font-extrabold sm:w-[120px]">
        {label}
      </span>
      <span className="text-[13px] leading-relaxed text-muted">{text}</span>
    </div>
  );
}
