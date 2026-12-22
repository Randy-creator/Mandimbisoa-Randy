# Mandimbisoa Randy — Portfolio

Personal site for Mandimbisoa Randy, full-stack and Dev/Sec Ops developer based in
Antananarivo, Madagascar. Bilingual (French / English), light and dark themes,
built with Next.js App Router and Tailwind CSS v4.

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

## Layout

The portfolio is a small desktop in the browser: a menu bar, a Dock, folders on
the desktop and draggable windows. Projects, experience, education and skills
live in folders; Notes holds the introduction, Mail is the contact form, and
Aperçu shows the CV.

```
app/          route, global stylesheet, contact API
components/
  os/           desktop shell: window manager, menu bar, Dock, Spotlight,
                desktop icons, notifications, boot screen, wallpaper
    apps/         Files, Notes, Terminal, Mail, Aperçu, Settings, About,
                  project and document windows
  providers/    locale context
  ui/           icons
lib/
  content.ts      typed FR/EN content (the single source of the information)
  os.ts           apps, folders, window sizes, wallpapers, accent colours
  os-copy.ts      FR/EN interface strings for the desktop
  file-system.ts  maps the content into folder items
  mail.ts         mail config and templates
public/       static assets
```

Copy lives in one place: `lib/content.ts` holds the `fr` and `en` dictionaries
behind a single type, so a missing translation is a compile error rather than a
blank string on the page.

## Desktop

The shell blends recent macOS (Liquid Glass surfaces, floating sidebars,
capsule toolbars, menu bar, Dock, Mission Control) with Windows 11 (Fluent
folder and file icons, a Start menu, Snap Layouts and taskbar-style
indicators). Motion uses spring curves written with CSS `linear()`.

- **Start menu** (first Dock icon): search, pinned apps, recommended projects,
  profile and restart.
- **Clock & calendar** widget: month navigation, week numbers, day selection with
  a relative label, keyboard support (arrows, Page Up / Page Down, Home). The
  menu-bar clock opens the same calendar.

- **Windows** open from the icon that launched them, minimise into the Dock and
  resize from every edge. Drag one to a screen edge or corner to tile it (with a
  live preview), to the top to fill the screen; hover the green button for the
  Snap Layouts. Double-click the title bar to zoom.
- **Mission Control**: `Ctrl ↑`, `F3` or *Fenêtre → Mission Control*.
- **Desktop**: icons can be dragged anywhere (positions are remembered), selected
  with a rectangle or `Ctrl`/`⌘`/`Shift` click, opened with a double-click and
  previewed with `Space` (Quick Look). Right-click for shortcuts, including
  *Ranger* to tidy them up. Dragging something over a folder springs it open.
- **Bin**: drop a desktop icon on it (or press `⌘ ⌫`); open it to put items back.
- **Dock**: magnification, bounce on launch, right-click menus, and drop targets:
  drop a project on Mail to write about it, or on any app to open it.
- **Files** starts at a *Portfolio* home with clickable folders, a path bar,
  icon / list / gallery views, back and forward, search and Quick Look.
- **Control Centre** (menu bar) toggles dark mode, rain, language, accent and
  wallpaper; the clock opens the widgets panel. Widgets also sit on the desktop.
- `Ctrl K` / `⌘ K` opens Spotlight. The Terminal understands `help`, `ls`,
  `open <name>`, `projects`, `skills`, `contact`, `theme`, `lang` and more.
- Preferences, icon positions and the Bin live in `localStorage`.
- On phones, windows open full screen and the desktop acts as a home screen.
- Animations are disabled under `prefers-reduced-motion`.

## Credits

The *Blue ribbons* and *Aurora* wallpapers are original artwork made for this
site.

Wallpapers from Wikimedia Commons:

- *Allée des Baobabs near Morondava* by Frank Vassen, CC BY 2.0 —
  https://commons.wikimedia.org/wiki/File:All%C3%A9e_des_Baobabs_near_Morondava,_Madagascar_2.jpg
- *Baobabs Avenue Sunset* by Zigomar, CC BY-SA 3.0 —
  https://commons.wikimedia.org/wiki/File:Baobabs_Avenue_Sunset_1.jpg

Project photos in `public/project/illustrations/` are CC0 or public domain,
found through Openverse.

## Contact form

`app/api/contact/route.ts` delivers through Gmail SMTP when `GMAIL_USER` and
`GMAIL_APP_PW` are set, and falls back to the Resend API when `RESEND_API_KEY`
is present. Without either, the visitor gets a `mailto:` link instead. The
endpoint strips header-injection characters and drops submissions that fill the
honeypot field. Templates and settings live in `lib/mail.ts`.

| Variable | Role |
| --- | --- |
| `CONTACT_TO_EMAIL` | Inbox(es) receiving messages, comma-separated. Defaults to `GMAIL_USER`. |
| `CONTACT_SENDER_NAME` | Sender name shown in the inbox. |
| `CONTACT_SUBJECT_PREFIX` | Prefix on every subject, `[Portfolio]` by default. |
| `CONTACT_AUTO_REPLY` | `true` sends visitors a confirmation in their language. |

Use a Google **App Password**, not your account password: enable 2-Step
Verification, then create one at <https://myaccount.google.com/apppasswords>.

## Reaching the dev server from another device

`next dev` already binds `0.0.0.0`, so the server is reachable on the machine's
LAN address out of the box. What blocks it is Next's cross-origin guard on
development assets: a request that arrives as `Sec-Fetch-Site: cross-site` with
`Sec-Fetch-Mode: no-cors` is answered with **403** unless its `Referer` host is
allowlisted, which leaves the page unstyled and unhydrated on a phone or laptop.

`allowedDevOrigins` in `next.config.ts` covers the RFC1918 ranges plus `*.local`.
Note that each `*` matches exactly one dot-separated label, with no partial-label
matching, so `192.168.*` does **not** cover `192.168.1.55` — it needs
`192.168.*.*`. Origins outside those ranges stay blocked.
