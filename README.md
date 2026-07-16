# Daily Standup Grand Prix

A polished, racing-themed single-page app for randomly determining the order teammates present during daily standup. Built for screen-sharing in Webex (or any meeting tool).

## Features

- Staggered two-column starting grid with **pole position** highlight
- Animated F1-style starting lights and slot-machine shuffle
- Meeting mode with next / previous / skip controls
- Team editor with `localStorage` persistence
- Optional Web Audio sounds (off by default)
- Keyboard shortcuts and fullscreen for presenting
- Copy order / Webex chat-friendly clipboard helpers
- `prefers-reduced-motion` support

## Quick start

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
npm run preview
```

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| Space | Shuffle grid |
| Enter / → | Next presenter (or start standup) |
| ← | Previous presenter |
| S | Skip presenter |
| F | Toggle fullscreen |
| Esc | Exit meeting mode / close modal |

Shortcuts are ignored while typing in an input field.

## Stack

React + TypeScript + Vite. No backend, no database, no UI framework.
