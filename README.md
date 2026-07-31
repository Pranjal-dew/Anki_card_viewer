# Anki Card Studio

**I got tired of Anki's template editor looking like it was made in 2004.** So I built a fast, modern web studio for it instead.

No clunky modal loops, no guessing how your flashcards look on mobile, and no restarting Anki just to test your CSS rules. Just a clean, live 3-panel workspace that works the way you actually want it to.

---

<p align="center">
  <img src="anki_studio_preview.png" alt="Anki Card Studio Screenshot" width="100%" style="border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);" />
</p>

---

### ⚡ What's inside

- **Live 3D & Responsive Stage** — Interactive 3D card flipping, side-by-side inspection, and live viewport switching for **Mobile**, **Tablet**, and **Desktop**.
- **100% Native Anki Model** — Built strictly around Anki's true hierarchy (`Note Types` ➔ `Notes Data` ➔ `Card Templates`).
- **Drag-and-Drop `.apkg` Parser** — Drop any `.apkg` deck. SQLite is unzipped and parsed 100% client-side via WebAssembly (`sql.js`). Nothing ever touches a server.
- **CodeMirror 6 Editor** — Full HTML/CSS syntax highlighting, instant preview updates, and 1-click field tag chips (`+ {{Front}}`).
- **5 Studio Themes** — Switch between **Dark Slate**, **Midnight OLED**, **Emerald Forest**, **Clean White**, and **Warm Paper**.
- **Local & Fast** — Persists everything locally in your browser with IndexedDB. Zero tracking, zero latency.

---

### 🌐 Try it out

👉 **[Launch Web App](https://pranjal-dew.github.io/anki-card-viewer/)** *(or host it yourself, code is open)*

---

### 💻 Run it locally

```bash
git clone https://github.com/Pranjal-dew/anki-card-viewer.git
cd anki-card-viewer
npm install
npm run dev
```

---

### 📄 License

MIT. Do whatever you want with it.
