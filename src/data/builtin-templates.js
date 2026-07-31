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
/* Master Card Styles (Pure Neutral Greys) */
body {
  margin: 0;
  padding: 24px;
  background-color: transparent;
  font-family: 'Inter', system-ui, sans-serif;
  box-sizing: border-box;
}

/* ☀️ 1. LIGHT THEMED CARD TEMPLATE */
.card-light {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 220px;
  text-align: center;
  background: #ffffff;
  color: #18181b;
  border-radius: 12px;
  border: 1px solid #e4e4e7;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}

.badge-light {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  background: #f4f4f5;
  color: #18181b;
  border: 1px solid #e4e4e7;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.title-light {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 12px 0 6px 0;
  color: #18181b;
}

.subtitle-light {
  font-size: 0.88rem;
  color: #52525b;
  margin: 0;
  max-width: 380px;
  line-height: 1.5;
}

.cue-light {
  font-size: 0.68rem;
  color: #a1a1aa;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-top: 14px;
}

.card-light.back {
  align-items: flex-start;
  text-align: left;
}

.header-light {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  width: 100%;
  padding-bottom: 10px;
  border-bottom: 1px solid #e4e4e7;
}

.header-light h3 {
  margin: 0;
  font-size: 1.1rem;
  color: #18181b;
}

.content-light {
  font-size: 0.88rem;
  line-height: 1.7;
  color: #27272a;
  width: 100%;
}
.content-light ul, .content-light ol { padding-left: 20px; margin: 8px 0; }
.content-light li { margin-bottom: 6px; }

/* 🌙 2. DARK THEMED CARD TEMPLATE */
.card-dark {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 220px;
  text-align: center;
  background: #181818;
  color: #f0f0f0;
  border-radius: 12px;
  border: 1px solid #2e2e2e;
  padding: 24px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
}

.badge-dark {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  background: #242424;
  color: #e0e0e0;
  border: 1px solid #333333;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.title-dark {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 12px 0 6px 0;
  color: #f0f0f0;
}

.subtitle-dark {
  font-size: 0.88rem;
  color: #a0a0a0;
  margin: 0;
  max-width: 380px;
  line-height: 1.5;
}

.cue-dark {
  font-size: 0.68rem;
  color: #666666;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-top: 14px;
}

.card-dark.back {
  align-items: flex-start;
  text-align: left;
}

.header-dark {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  width: 100%;
  padding-bottom: 10px;
  border-bottom: 1px solid #2e2e2e;
}

.header-dark h3 {
  margin: 0;
  font-size: 1.1rem;
  color: #f0f0f0;
}

.content-dark {
  font-size: 0.88rem;
  line-height: 1.7;
  color: #e0e0e0;
  width: 100%;
}
.content-dark ul, .content-dark ol { padding-left: 20px; margin: 8px 0; }
.content-dark li { margin-bottom: 6px; }
`;

export const BUILTIN_NOTE_TYPES = [
  {
    id: "nt-tutorial",
    name: "Web App Tutorial",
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
