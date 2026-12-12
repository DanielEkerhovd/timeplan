import { siDiscord } from 'simple-icons'

/**
 * Gatherapp.gg sin eigen Discord-server. Same lenke på framsida og i appen,
 * så det er berre her den må endrast.
 */
export const COMMUNITY_DISCORD_URL = 'https://discord.gg/bZadQHMu7q'

/** Ko-fi-sida for tips. Berre eingongsgåver, ikkje medlemskap eller abonnement. */
export const SUPPORT_URL = 'https://ko-fi.com/danielekerhovd'

/** Ko-fi sitt innebygde tipsskjema. Blir berre lasta når nokon trykkjer, så ingenting frå Ko-fi køyrer før det. */
export const SUPPORT_EMBED_URL = 'https://ko-fi.com/danielekerhovd/?hidefeed=true&widget=true&embed=true&preview=true'

/** Discord-logoen frå simple-icons, så forma er den offisielle. Fargen kjem frå currentColor. */
export function DiscordIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" role="img" aria-hidden="true">
      <path d={siDiscord.path} />
    </svg>
  )
}
