# 🃏 Anki Card Studio

<p align="center">
  <strong style="font-size: 1.4rem;">The Professional Card Template Suite & Deck Workspace for Anki</strong><br>
  <i>Design, build, and test responsive Anki card templates live across desktop and mobile viewports with real-time CSS/HTML syntax highlighting and in-browser <code>.apkg</code> parsing.</i>
</p>

<p align="center">
  <a href="https://pranjal-dew.github.io/Anki_card_viewer/"><strong>🌐 Launch Web Application</strong></a> •
  <a href="#-product-overview">Product Overview</a> •
  <a href="#-core-features">Core Features</a> •
  <a href="#-getting-started">Getting Started</a>
</p>

---

<p align="center">
  <img src="anki_studio_preview.jpg" alt="Anki Card Studio Interface Preview" width="100%" style="border-radius: 12px; box-shadow: 0 12px 36px rgba(0,0,0,0.4);" />
</p>

---

## 🚀 Product Overview

**Anki Card Studio** is an all-in-one web-based IDE engineered for Anki template creators, deck publishers, language learning deck developers, and medical flashcard authors. 

Instead of dealing with standard Anki's restrictive modal dialogs and manual device testing, **Anki Card Studio** delivers a high-productivity 3-panel workspace:
- **Interactive 3D Stage**: Live front/back card flip, side-by-side comparative inspection, and continuous scroll views.
- **DevTools Viewport Simulator**: Test card responsiveness across **Computer (100%)**, **Mobile (375×667)**, and **Tablet (768×1024)** viewports with orientation rotation (`🔄`) and smart canvas auto-scaling.
- **In-Browser `.apkg` Engine**: Inspect SQLite databases (`collection.anki21` / `collection.anki2`) directly in the browser via WebAssembly without uploading files to any external server.

---

## ✨ Core Features

- 🧬 **Native 3-Tier Anki Engine**: Architected around Anki's true structural hierarchy (`Note Types` ➔ `Notes Data` ➔ `Card Templates`).
- 🎨 **5 Curated Studio Themes**: Instant switching between **Dark Slate**, **Midnight OLED**, **Emerald Forest**, **Clean White**, and **Warm Paper**.
- 📝 **100% In-App Studio Dialogs**: Create Note Types, define dynamic field schemas (`+ Add Field`), add card templates, and edit note values inside a unified dialog system.
- 💻 **CodeMirror 6 Editor**: HTML (Front & Back) and CSS editor with syntax highlighting, live debounced updates, and dynamic `+ {{FieldName}}` quick-insert chips.
- 📦 **SQLite `.apkg` Deck Unzipper**: Powered by WebAssembly (`sql.js`) and `JSZip` to parse any `.apkg` archive client-side.
- 💾 **Template JSON Export & Import**: Export custom card templates as JSON files for distribution and backup.
- 🔒 **Local & Private**: All data is persisted in the browser via IndexedDB. Zero cloud uploads, zero telemetry.

---

## 🏗️ Workspace Architecture

```
 ┌──────────────────────┬────────────────────────────────┬──────────────────────┐
 │  🧬 Note Types        │  📱 Viewport Controls          │  📝 CodeMirror 6     │
 │  📚 Notes Data       │  🃏 Interactive Card Stage     │     HTML / CSS       │
 │  🃏 Card Templates   │  🔄 3D Flip / Side-by-Side     │  + {{FieldName}}     │
 └──────────────────────┴────────────────────────────────┴──────────────────────┘
   [ ◧ Collapse Left ]                                     [ Collapse Right ◨ ]
```

- **Left Panel**: Collapsible 3-tier sidebar for Note Types, Notes Data, and Card Templates with active selection badges (`✓`).
- **Middle Panel**: Device viewport switcher, zoom level indicator, layout modes, and fullscreen stage.
- **Right Panel**: Dual HTML and CSS CodeMirror 6 editor with hot-reload rendering.

---

## ⚡ Getting Started (Local Setup)

```bash
# Clone repository
git clone https://github.com/Pranjal-dew/Anki_card_viewer.git
cd Anki_card_viewer

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```

Open `http://localhost:3000/` in your browser.

---

## 🛠️ Technology Stack

- **Core Engine**: Vanilla JavaScript (ES Modules), HTML5, CSS3
- **Build System**: Vite 6
- **Storage**: IndexedDB (`idb`)
- **Code Editor**: CodeMirror 6 (`@codemirror/lang-html`, `@codemirror/lang-css`)
- **Deck Engine**: WebAssembly (`sql.js`), `JSZip`

---

## 📄 License

MIT License © 2026 [Pranjal](https://github.com/Pranjal-dew). Free and open-source for the global Anki community.
