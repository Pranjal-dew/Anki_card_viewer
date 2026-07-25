# 🃏 Anki Card Studio

<p align="center">
  <strong style="font-size: 1.3rem;">Modern Card Template Designer & Deck Viewer for Anki</strong><br>
  <i>Design, edit, and preview Anki card templates live across multiple devices with real-time CSS/HTML syntax highlighting and instant <code>.apkg</code> importing.</i>
</p>

<p align="center">
  <a href="https://pranjal-dew.github.io/Anki_card_viewer/"><strong>🌐 Launch Live Web App</strong></a> •
  <a href="#-key-features">Key Features</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-anki-data-hierarchy">Anki Hierarchy</a>
</p>

---

## 🌟 Why Anki Card Studio?

In standard Anki, customizing card templates or tweaking CSS themes can be clunky—requiring constant window toggling, modal popups, and manual testing on real devices to check responsive layouts.

**Anki Card Studio** provides a dedicated, 3-panel web application built specifically for Anki creators and learners:
1. **Live 3D Card Preview**: Test front/back card flips, side-by-side view, or scroll view instantly.
2. **Device Viewport Tester**: Simulator for Mobile, Tablet, and Desktop with orientation flip (`🔄`) and canvas auto-scaling.
3. **In-Browser `.apkg` Parser**: Drag-and-drop any `.apkg` Anki deck file to inspect note types, CSS rules, and field data without installing anything.

---

## ✨ Key Features

- 🧬 **True Anki 3-Tier Data Model**: Built matching Anki's native engine (`Note Types` ➔ `Notes Data` ➔ `Card Templates`).
- 🎨 **5 Studio Color Themes**: Switch between **Dark Slate**, **Midnight OLED**, **Emerald Forest**, **Clean White**, and **Warm Paper**.
- 📝 **100% In-App Dialog System**: Create Note Types, define custom schema fields (`+ Add Field`), edit card templates, and enter note data without browser popups.
- 📱 **Responsive Viewport Simulator**: Preview cards on **Computer (100%)**, **Mobile (375×667)**, or **Tablet (768×1024)** with portrait/landscape toggling.
- 💻 **CodeMirror 6 Editor**: HTML (Front & Back) and CSS editor with syntax highlighting and dynamic `+ {{FieldName}}` quick-insert chips.
- 📦 **Native SQLite `.apkg` Parser**: Unzips `.apkg` archives and reads SQLite collections directly in the browser via WebAssembly (`sql.js`) & `JSZip`.
- 💾 **JSON Export & Import**: Export custom card templates as JSON files to share with the Anki community.
- 🔒 **Privacy-First & Offline**: Powered by IndexedDB. All data stays 100% local in your browser.

---

## 🏗️ Studio Workspace Layout

```
 ┌──────────────────────┬────────────────────────────────┬──────────────────────┐
 │  🧬 Note Types        │  📱 Viewport Controls          │  📝 CodeMirror 6     │
 │  📚 Notes Data       │  🃏 Interactive Card Stage     │     HTML / CSS       │
 │  🃏 Card Templates   │  🔄 3D Flip / Side-by-Side     │  + {{FieldName}}     │
 └──────────────────────┴────────────────────────────────┴──────────────────────┘
   [ ◧ Collapse Left ]                                     [ Collapse Right ◨ ]
```

- **Left Panel**: Collapsible 3-tiered list of Note Types, Notes Data, and Card Templates with active selection checkmarks (`✓`).
- **Middle Panel**: Responsive canvas with layout controls, device preset matrix, and fullscreen mode (`⛶`).
- **Right Panel**: CodeMirror 6 editor with live hot-reloading preview updates.

---

## ⚡ Getting Started (Local Setup)

Clone the repository and launch the local Vite dev server:

```bash
# Clone repository
git clone https://github.com/Pranjal-dew/Anki_card_viewer.git
cd Anki_card_viewer

# Install dependencies
npm install

# Start Vite local development server
npm run dev
```

Open `http://localhost:3000/` in your browser.

---

## 🛠️ Built With

- **Core**: Vanilla JavaScript (ES Modules), HTML5, CSS3
- **Bundler**: Vite 6
- **Storage**: IndexedDB (`idb`)
- **Code Editor**: CodeMirror 6 (`@codemirror/lang-html`, `@codemirror/lang-css`)
- **Deck Parser**: WebAssembly (`sql.js`), `JSZip`

---

## 📄 License

MIT License © 2026 [Pranjal](https://github.com/Pranjal-dew). Free and open-source for all Anki users!
