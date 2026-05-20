# Soundwave

A next-generation premium desktop client for SoundCloud.

Soundwave is an Electron + React + TypeScript desktop app with a cinematic,
glassmorphic UI, GPU-accelerated visuals, BPM-reactive backgrounds, a
fullscreen immersive player, mini-player mode, native tray + media key
support, and a fully-typed SoundCloud API layer driven by a user-pasted
OAuth token.

## Highlights

- **Cinematic UI** — glass surfaces, ambient blurred backgrounds, dynamic
  accent extracted from artwork, soft neon-orange glows, mouse-follow
  lighting, animated skeletons.
- **Immersive Player** — fullscreen mode with WebGL shader backdrop, real-time
  spectrum visualizer (`bars` / `mirror` / `orbit`), 3D-feeling vinyl/CD
  view, animated waveform, lyrics overlay, queue drawer.
- **Animation Stack** — Framer Motion (page transitions, shared element
  pills, queue reordering), custom canvas2d + WebGL shaders (ambient
  backdrop), GSAP-ready hooks.
- **Audio Engine** — `HTMLAudioElement` driven by a `WebAudio` graph
  (`MediaElementSource → Gain → Analyser → Destination`). Single instance,
  visualizer-friendly, BPM estimator included.
- **State** — Zustand stores (`auth`, `player`, `ui`) with
  `@tanstack/react-query` caching for SoundCloud responses.
- **Desktop** — custom frameless titlebar (Mica / vibrancy support), tray
  with media controls, global media-key shortcuts, always-on-top mini
  player window, native notifications, Discord Rich Presence hook.

## Quick start

```bash
npm install
npm run dev          # launches Vite + Electron with hot-reload
npm run lint
npm run typecheck
npm run build        # produces unpacked desktop binary in ./release
npm run build:unpacked   # quick local build, skips installer signing
```

The first time the app launches you will be greeted by a token gate:

1. Sign in to https://soundcloud.com in any browser.
2. DevTools → Application → Cookies → soundcloud.com.
3. Copy the value of the `oauth_token` cookie.
4. Paste it into Soundwave.

The token is stored locally (localStorage in the renderer) and used for the
`Authorization: OAuth <token>` header on every SoundCloud API call. Soundwave
auto-discovers the matching `client_id` from soundcloud.com's web bundle on
first run.

## Architecture

```
electron/                 Main process + preload bridge (frameless window, tray, IPC)
shared/                   Shared TS types (reserved)
src/
  lib/
    api/                  Typed SoundCloud client (v2 endpoints + helpers)
    audio/                AudioEngine, BPM estimator
    desktop/              Renderer-side desktop bridge (with web stub fallback)
    cache/                Query client + persisted localStorage helper
    utils/                cn(), format(), color extraction, easings
  store/                  Zustand stores: auth, player, ui
  hooks/                  React hooks for SoundCloud queries + UI effects
  components/
    primitives/           GlassPanel, NeonButton, Tooltip, Avatar, Skeleton, Spinner
    layout/               Titlebar, Sidebar, AppShell, NowPlayingBar, MiniPlayer
    fx/                   AmbientBackground, MouseGlow, Visualizer, ShaderCanvas
    player/               FullscreenPlayer, VinylDisc, Waveform, QueueDrawer
    tracks/               TrackRow, TrackGrid, PlaylistCard, ArtistCard
    auth/                 TokenGate
  pages/                  Home, Feed, Search, Library, Liked, History, Following,
                          Playlist, Artist, Track, Settings
  styles/                 globals.css (Tailwind), design tokens
```

## Keyboard shortcuts

- `Space` — play / pause
- `F` — toggle fullscreen immersive player
- `Shift+→` — next track
- `Shift+←` — previous track
- Media keys (`Play/Pause`, `Next`, `Previous`, `Stop`) — wired globally via
  Electron's `globalShortcut` API.

## Notes & follow-ups

- Discord Rich Presence is stubbed as an IPC handler — wire to `discord-rpc`
  in `electron/main.ts → presence:update`.
- Offline cache is scaffolded (TanStack Query + localStorage). For full
  offline track storage, add an Electron `session.on('will-download')` hook
  and persist files to `app.getPath('userData')`.
- The codebase aims to be production-ready scaffolding — not all SoundCloud
  endpoints are wired into every page. Adding a new endpoint is a 3-line
  change in `lib/api/soundcloud.ts` + a hook in `hooks/useSoundCloud.ts`.

## License

MIT
