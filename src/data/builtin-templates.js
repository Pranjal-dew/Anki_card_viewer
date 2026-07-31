const LIGHT_FRONT_HTML = `<div class="card-light front">
  <span class="badge-light">☀️ Light Theme Template</span>
  <h2 class="title-light">{{Title}}</h2>
  <p class="subtitle-light">{{Subtitle}}</p>
  <div class="cue-light">Click card or flip button below ↓</div>
</div>`;

const LIGHT_BACK_HTML = `<div class="card-light back">
  <div class="header-light">
    <span class="badge-light">☀️ Light Theme Template</span>
    <h3>{{Title}}</h3>
  </div>
  <div class="content-light">
    {{Content}}
  </div>
</div>`;

const DARK_FRONT_HTML = `<div class="card-dark front">
  <span class="badge-dark">🌙 Dark Theme Template</span>
  <h2 class="title-dark">{{Title}}</h2>
  <p class="subtitle-dark">{{Subtitle}}</p>
  <div class="cue-dark">Click card or flip button below ↓</div>
</div>`;

const DARK_BACK_HTML = `<div class="card-dark back">
  <div class="header-dark">
    <span class="badge-dark">🌙 Dark Theme Template</span>
    <h3>{{Title}}</h3>
  </div>
  <div class="content-dark">
    {{Content}}
  </div>
</div>`;

const TUTORIAL_CSS = `
/* Master Card Styles */
body {
  margin: 0;
  padding: 16px;
  background-color: transparent;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  box-sizing: border-box;
}

/* ☀️ 1. LIGHT THEMED CARD TEMPLATE (Clean Editorial Light Style) */
.card-light {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: calc(100vh - 32px);
  box-sizing: border-box;
  text-align: center;
  background: #ffffff;
  color: #0f172a;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  padding: 40px 32px;
  box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.05);
}

.badge-light {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 14px;
  border-radius: 999px;
  background: #f8fafc;
  color: #475569;
  border: 1px solid #cbd5e1;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.title-light {
  font-size: 1.8rem;
  font-weight: 800;
  margin: 20px 0 10px 0;
  color: #0f172a;
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.subtitle-light {
  font-size: 0.98rem;
  color: #475569;
  margin: 0;
  width: 100%;
  max-width: 600px;
  line-height: 1.6;
}

.cue-light {
  font-size: 0.72rem;
  color: #94a3b8;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-top: 28px;
  font-weight: 600;
}

.card-light.back {
  align-items: flex-start;
  text-align: left;
  justify-content: flex-start;
}

.header-light {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  width: 100%;
  padding-bottom: 14px;
  border-bottom: 2px dashed #e2e8f0;
}

.header-light h3 {
  margin: 0;
  font-size: 1.3rem;
  color: #0f172a;
  font-weight: 700;
}

.content-light {
  font-size: 0.95rem;
  line-height: 1.75;
  color: #334155;
  width: 100%;
}
.content-light ul, .content-light ol { padding-left: 24px; margin: 14px 0; }
.content-light li { margin-bottom: 10px; }
.content-light code {
  background: #f1f5f9;
  padding: 2px 6px;
  border-radius: 4px;
  color: #0f172a;
  font-family: monospace;
  font-size: 0.88rem;
}

/* 🌙 2. DARK THEMED CARD TEMPLATE (Pure Neutral Dark / Black & Shades of Grey) */
.card-dark {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: calc(100vh - 32px);
  box-sizing: border-box;
  text-align: center;
  background: radial-gradient(circle at top left, #1c1c1c, #101010);
  color: #f5f5f5;
  border-radius: 16px;
  border: 1px solid #262626;
  padding: 40px 32px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.7);
}

.badge-dark {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 14px;
  border-radius: 999px;
  background: #1f1f1f;
  color: #d4d4d4;
  border: 1px solid #333333;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.title-dark {
  font-size: 1.8rem;
  font-weight: 800;
  margin: 20px 0 10px 0;
  color: #ffffff;
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.subtitle-dark {
  font-size: 0.98rem;
  color: #a3a3a3;
  margin: 0;
  width: 100%;
  max-width: 600px;
  line-height: 1.6;
}

.cue-dark {
  font-size: 0.72rem;
  color: #737373;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-top: 28px;
  font-weight: 600;
}

.card-dark.back {
  align-items: flex-start;
  text-align: left;
  justify-content: flex-start;
}

.header-dark {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  width: 100%;
  padding-bottom: 14px;
  border-bottom: 1px solid #262626;
}

.header-dark h3 {
  margin: 0;
  font-size: 1.3rem;
  color: #ffffff;
  font-weight: 700;
}

.content-dark {
  font-size: 0.95rem;
  line-height: 1.75;
  color: #e5e5e5;
  width: 100%;
}
.content-dark ul, .content-dark ol { padding-left: 24px; margin: 14px 0; }
.content-dark li { margin-bottom: 10px; }
.content-dark code {
  background: #1f1f1f;
  padding: 2px 6px;
  border-radius: 4px;
  color: #f5f5f5;
  border: 1px solid #333333;
  font-family: monospace;
  font-size: 0.88rem;
}
`;

export const BUILTIN_NOTE_TYPES = [
  {
    id: "nt-tutorial",
    name: "Tutorials",
    isBuiltin: true,
    fields: ["Title", "Subtitle", "Content"],
    css: TUTORIAL_CSS,
    cardTemplates: [
      {
        id: "card-tutorial-light",
        name: "Card 1: Light Theme",
        frontHtml: LIGHT_FRONT_HTML,
        backHtml: LIGHT_BACK_HTML
      },
      {
        id: "card-tutorial-dark",
        name: "Card 2: Dark Theme",
        frontHtml: DARK_FRONT_HTML,
        backHtml: DARK_BACK_HTML
      }
    ]
  }
];

export const INITIAL_NOTES = [
  {
    id: "note-tutorial-1",
    noteTypeId: "nt-tutorial",
    fields: {
      Title: "Welcome to Anki Card Viewer! 👋",
      Subtitle: "A fast, modern studio to design, test, and preview your Anki card templates live.",
      Content: `<ul>
        <li><strong>Left Sidebar:</strong> Manage Note Types, Note Records, and Card Templates.</li>
        <li><strong>Middle Stage:</strong> Test cards live across Mobile, Tablet, and Computer viewports.</li>
        <li><strong>Right Panel:</strong> Live HTML & CSS CodeMirror editor with instant hot reloading.</li>
      </ul>`
    }
  },
  {
    id: "note-tutorial-2",
    noteTypeId: "nt-tutorial",
    fields: {
      Title: "How Note Data & Templates Work",
      Subtitle: "Understand how fields in your notes populate your HTML card templates.",
      Content: `<ol>
        <li>Place placeholders like <code>{{Title}}</code> or <code>{{Content}}</code> in your HTML template.</li>
        <li>Anki Card Viewer dynamically replaces placeholders with the selected note's field data.</li>
        <li>Try clicking <strong>Edit Note</strong> (✏️) in the left panel to change field values on the fly!</li>
      </ol>`
    }
  },
  {
    id: "note-tutorial-3",
    noteTypeId: "nt-tutorial",
    fields: {
      Title: "Live CSS & Custom Themes",
      Subtitle: "Edit card styling in real-time without restarting Anki desktop.",
      Content: `<ul>
        <li>Switch between <strong>Dark Mode</strong> 🌙 and <strong>Light Mode</strong> ☀️ in ⚙ Settings.</li>
        <li>Edit CSS rules in the right panel — changes render instantly inside the iframe.</li>
        <li>Import any <strong>.apkg</strong> deck package to inspect its full template & cards offline!</li>
      </ul>`
    }
  }
];
