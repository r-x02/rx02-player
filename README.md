# 🎧 R-X02 | Player

**Your personal, local music world — no accounts, no uploads, no nonsense.**

A cute, minimal, browser-based music player. Drop in your own audio files, hit play, and vibe. Built with plain HTML, CSS, and JavaScript — no frameworks, no build step, no dependencies.

🔗 **Live demo:** _(https://rx02-player.netlify.app/)_

---

## ✨ What is this?

AVA-Player is a self-contained music player that runs entirely in your browser. You load your own local audio files (nothing is uploaded anywhere — it's all handled client-side with `URL.createObjectURL`), and it gives you a proper little player experience: a spinning vinyl disc, a playlist, shuffle/loop, volume control, keyboard shortcuts, light/dark themes, and even a tiny mascot who waves at you.

No sign-up. No server. No tracking. Just open the file and play your music.

## 🔥 Features

- 🎵 **Play local audio files** — MP3, WAV, OGG, M4A, FLAC, AAC, and more
- 📁 **Add files or whole folders** — click to browse, or just drag & drop onto the playlist
- 💿 **Spinning vinyl disc** — with a cute headphone-wearing mascot in the center
- 🦎 **Pip the gecko** — a little animated buddy peeking from behind the disc; click him for a cute message
- 🔀 **Shuffle & 🔁 Loop** — the essentials
- 🌗 **Light / Dark theme toggle** — remembers your choice
- ⌨️ **Keyboard shortcuts** — Space, arrows, S, L, M (see below)
- 📱 **Fully responsive** — a centered card layout on desktop, a stacked scrollable layout on tablet/mobile
- 🔒 **Client-side & secure** — file type/size validation, no data ever leaves your browser
- ✨ **Splash & loading screens** — with a little handwritten-style quote to set the mood

## ⌨️ Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Play / Pause |
| `←` / `→` | Previous / Next track |
| `S` | Toggle Shuffle |
| `L` | Toggle Loop |
| `M` | Mute / Unmute |

## 🎨 Theme

The whole UI is built on a small set of CSS custom properties (see the top of `css/style.css`), so re-theming it is just a matter of swapping a few hex values:

```css
--accent: #C5B3D3;       /* lilac — primary accent */
--accent-rose: #F5CBCB;  /* dusty rose — secondary accent */
--accent-light: #FFE2E2; /* soft blush — lightest accent */
--accent-deep: #8F7699;  /* deep mauve — contrast/hover states */
```

Font is [Caveat](https://fonts.google.com/specimen/Caveat), a handwritten-style Google Font, loaded via CDN in `index.html`.

## 📂 Project Structure

```
ava-player/
├── index.html        # Markup only — structure, no styling/logic inline
├── css/
│   └── style.css      # All styling, theming, animations, and responsive rules
└── js/
    └── script.js       # All app logic — playback, playlist, theming, mascot
```

Kept deliberately dependency-free — no npm install, no build tools. Just three files.

## 🚀 Getting Started

Since it's a static site with zero dependencies, you've got two options:

**Option 1 — Just open it**
Double-click `index.html` and it'll open in your browser. Done.

**Option 2 — Serve it locally** *(recommended, avoids occasional browser file-access quirks)*
```bash
# From the project folder
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```
or, if you have Node installed:
```bash
npx serve .
```

No install step, no `.env`, no backend required.

## 🔒 A Note on Privacy & Security

- Audio files are read entirely in-browser using `URL.createObjectURL()` — nothing is ever uploaded or sent anywhere
- File type is validated against both MIME type and extension before being accepted
- A 500MB per-file size cap is enforced to avoid the browser choking on huge files
- Object URLs are properly revoked on page unload to avoid memory leaks

## 🗺️ Ideas for What's Next

- [ ] Drag-to-reorder playlist
- [ ] Save/restore playlist across sessions (would need `localStorage` or IndexedDB for file handles)
- [ ] Custom theme picker in the UI itself
- [ ] Waveform visualizer instead of a plain progress bar
- [ ] More mascot reactions 🦎

## 🤝 Contributing

Found a bug or have an idea? Contributions are welcome:

1. Fork the repo
2. Create a branch (`git checkout -b feature/something-cool`)
3. Commit your changes
4. Open a Pull Request

## 📄 License

No license specified yet — add one (MIT is a solid, permissive default) if you plan to share this more widely.

## 👤 Author

Built by **r-x02**
🌐 [r-x02.in](https://www.r-x02.in)

---

⭐ If you like RX02-Player, a star on the repo goes a long way!
