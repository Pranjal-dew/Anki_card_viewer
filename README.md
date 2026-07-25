# 🃏 Anki Card Studio

> **Template Designer, Theme Switcher & Deck Previewer for Anki**

**Anki Card Studio** is a standalone, browser-based workspace for designing, testing, and previewing Anki card templates and decks. Built for all Anki users who want an instant, beautiful way to preview templates across devices without touching Anki desktop code.

---

## ✨ Key Features

- 🧬 **Anki 3-Tier Data Model**: Full support for Note Types (Blueprints), Card Templates (Printed views), and Notes Data (Raw info).
- 📱 **DevTools-Grade Viewport Tester**: Preview cards on Computer, Mobile (`375×667`), or Tablet (`768×1024`) with `🔄 Orientation Rotate` and canvas auto-scaling.
- 🎨 **5 Curated Color Themes**: Switch between Dark Slate, Midnight OLED, Emerald Forest, Clean White, and Warm Paper.
- ⚡ **In-App Studio Dialogs**: 100% in-app forms for creating Note Types, dynamic field schemas, Card Templates, and Note entries.
- 📦 **`.apkg` Deck Importer**: Import `.apkg` files directly in your browser using WebAssembly (`sql.js`) and `JSZip`.
- 💾 **JSON Export & Import**: Export templates as standalone JSON files to share with other users.
- 🔒 **Local & Private**: All data is stored locally in your browser using IndexedDB. No server uploads required!

---

## 🚀 Quick Start (Local Development)

```bash
# Clone the repository
git clone https://github.com/Pranjal-dew/Anki_card_viewer.git
cd Anki_card_viewer

# Install dependencies
npm install

# Start local dev server
npm run dev
```

Visit `http://localhost:3000/` in your browser.

---

## 🛠️ Built With

- **Vite + Vanilla JS (ES Modules)**
- **IndexedDB** (`idb`)
- **CodeMirror 6** (HTML/CSS Live Syntax Highlighting)
- **JSZip + sql.js (WASM)** (In-browser SQLite `.apkg` deck unzipping and parsing)
