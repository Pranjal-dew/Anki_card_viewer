const CAMBRIDGE_FRONT_HTML = `<div class="front-inner">
  {{#CEFR}}<span class="cefr-badge lg">{{CEFR}}</span>{{/CEFR}}
  <h2 class="card-word">{{Word}}</h2>
  {{#PartOfSpeech}}<span class="card-pos-tag">{{PartOfSpeech}}</span>{{/PartOfSpeech}}
  <p class="flip-cue">click card to flip ↓</p>
</div>`;

const CAMBRIDGE_BACK_HTML = `<div class="back-header">
  <span class="back-word">{{Word}}</span>
  {{#PartOfSpeech}}<span class="card-pos-tag">{{PartOfSpeech}}</span>{{/PartOfSpeech}}
  {{#CEFR}}<span class="cefr-badge lg">{{CEFR}}</span>{{/CEFR}}
</div>
<div class="card-section">
  <div class="sec-header">
    <span class="sec-icon">🔊</span>
    <span class="sec-label">Pronunciation</span>
  </div>
  <div class="pron-grid">
    {{#TranscriptionUK}}
    <div class="pron-block uk-block">
      <span class="dialect-badge uk-badge">🇬🇧 UK</span>
      <span class="ipa">/ {{TranscriptionUK}} /</span>
    </div>
    {{/TranscriptionUK}}
    {{#TranscriptionUS}}
    <div class="pron-block us-block">
      <span class="dialect-badge us-badge">🇺🇸 US</span>
      <span class="ipa">/ {{TranscriptionUS}} /</span>
    </div>
    {{/TranscriptionUS}}
  </div>
</div>
<div class="card-section def-sec">
  <div class="sec-header">
    <span class="sec-icon">📖</span>
    <span class="sec-label">Definition</span>
  </div>
  <div class="def-body">{{Definition}}</div>
</div>`;

const REVERSE_FRONT_HTML = `<div class="front-inner">
  <span class="card-pos-tag">Recall Word</span>
  <div style="font-size: 1.1rem; line-height: 1.6; padding: 20px;">{{Definition}}</div>
  <p class="flip-cue">what is the word? ↓</p>
</div>`;

const REVERSE_BACK_HTML = `<div class="back-header">
  <h2 class="card-word" style="font-size: 2rem;">{{Word}}</h2>
  {{#CEFR}}<span class="cefr-badge lg">{{CEFR}}</span>{{/CEFR}}
</div>
<div class="card-section def-sec">
  <div class="def-body">{{Definition}}</div>
</div>`;

const BASE_CAMBRIDGE_CSS = `
:root {
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-serif: 'Lora', Georgia, serif;
  --bg-card:    #161b22;
  --bg-raised:  #21262d;
  --bdr:        rgba(255,255,255,.08);
  --tx-1:       #e6edf3;
  --tx-2:       #8b949e;
  --tx-3:       #484f58;
  --word-grad:  linear-gradient(135deg,#fff 30%,#a8c8f0 100%);
  --pos-bg:     #2d1b69; --pos-tx: #b392f0; --pos-bdr: #6e40c9;
  --uk-bg:      #0d1f3c; --uk-bdr: #1d6fa4; --uk-ac:  #58b4e8; --uk-bdg: #1d4c72;
  --us-bg:      #2a1520; --us-bdr: #9c2a4f; --us-ac:  #f0748a; --us-bdg: #6b1f37;
  --def-bg:     #141f14; --def-bdr: #2d6a2d; --def-ac: #5dbf5d;
}

body {
  margin: 0;
  padding: 20px;
  font-family: var(--font-sans);
  background-color: var(--bg-card);
  color: var(--tx-1);
  box-sizing: border-box;
}

*, *::before, *::after { box-sizing: inherit; }

.front-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 30px 20px;
  min-height: 220px;
  text-align: center;
}

.card-word {
  font-family: var(--font-serif);
  font-size: clamp(1.8rem, 5vw, 2.8rem);
  font-weight: 600;
  margin: 0;
  background: var(--word-grad);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1.12;
}

.card-pos-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 14px;
  border: 1px solid var(--pos-bdr);
  background: var(--pos-bg);
  color: var(--pos-tx);
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  font-style: italic;
}

.flip-cue {
  font-size: 0.68rem;
  color: var(--tx-3);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  margin-top: 10px;
}

.cefr-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  font-weight: 800;
  font-size: 0.72rem;
  padding: 4px 10px;
  background: var(--pos-bg);
  color: var(--pos-tx);
  border: 1px solid var(--pos-bdr);
}

.back-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--bdr);
  background: var(--bg-raised);
}

.back-word {
  font-family: var(--font-serif);
  font-size: 1.5rem;
  font-weight: 600;
  background: var(--word-grad);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.card-section { border-top: 1px solid var(--bdr); }
.card-section:first-child { border-top: none; }

.sec-header {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  background: var(--bg-raised);
}
.sec-label {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--tx-2);
}

.pron-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1px;
  background: var(--bdr);
}

.pron-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
}

.uk-block { background: var(--uk-bg); border-left: 3px solid var(--uk-ac); }
.us-block { background: var(--us-bg); border-left: 3px solid var(--us-ac); }

.dialect-badge {
  font-size: 0.62rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  width: fit-content;
}
.uk-badge { background: var(--uk-bdg); color: var(--uk-ac); border: 1px solid var(--uk-bdr); }
.us-badge { background: var(--us-bdg); color: var(--us-ac); border: 1px solid var(--us-bdr); }

.ipa {
  font-family: var(--font-serif);
  font-size: 0.95rem;
  font-style: italic;
  color: var(--tx-1);
}

.def-body {
  padding: 14px 18px;
  background: var(--def-bg);
  border-left: 3px solid var(--def-bdr);
  font-size: 0.88rem;
  line-height: 1.7;
  color: var(--tx-1);
}
.def-body ol, .def-body ul { padding-left: 1.2em; margin: 0; }
`;

export const BUILTIN_NOTE_TYPES = [
  {
    id: "nt-cambridge-vocab",
    name: "Cambridge Vocabulary",
    isBuiltin: true,
    fields: ["Word", "CEFR", "PartOfSpeech", "TranscriptionUK", "TranscriptionUS", "Definition"],
    css: BASE_CAMBRIDGE_CSS,
    cardTemplates: [
      {
        id: "card-cambridge-recognition",
        name: "Card 1: Recognition (Word → Meaning)",
        frontHtml: CAMBRIDGE_FRONT_HTML,
        backHtml: CAMBRIDGE_BACK_HTML
      },
      {
        id: "card-cambridge-production",
        name: "Card 2: Production (Meaning → Word)",
        frontHtml: REVERSE_FRONT_HTML,
        backHtml: REVERSE_BACK_HTML
      }
    ]
  },
  {
    id: "nt-basic",
    name: "Basic (Front / Back)",
    isBuiltin: true,
    fields: ["Front", "Back"],
    css: `body { background: #0f172a; color: #f8fafc; font-family: system-ui, sans-serif; padding: 24px; text-align: center; }\n.front-text { font-size: 1.8rem; font-weight: 600; color: #38bdf8; }\n.back-text { font-size: 1.2rem; line-height: 1.6; color: #e2e8f0; margin-top: 16px; }`,
    cardTemplates: [
      {
        id: "card-basic-standard",
        name: "Card 1: Standard",
        frontHtml: `<div class="front-text">{{Front}}</div>`,
        backHtml: `{{FrontSide}}\n<hr style="border:none; border-top: 1px solid #334155; margin: 20px 0;">\n<div class="back-text">{{Back}}</div>`
      }
    ]
  }
];

export const INITIAL_NOTES = [
  {
    id: "note-1",
    noteTypeId: "nt-cambridge-vocab",
    fields: {
      Word: "acquire",
      CEFR: "B2",
      PartOfSpeech: "verb",
      TranscriptionUK: "əˈkwaɪər",
      TranscriptionUS: "əˈkwaɪr",
      Definition: `<ol><li>To get something, especially knowledge, skills, or an object:<br><em>"She has acquired a good knowledge of English."</em></li><li>To obtain something by buying or being given it.</li></ol>`
    }
  },
  {
    id: "note-2",
    noteTypeId: "nt-cambridge-vocab",
    fields: {
      Word: "ambiguous",
      CEFR: "C1",
      PartOfSpeech: "adjective",
      TranscriptionUK: "æmˈbɪɡjuəs",
      TranscriptionUS: "æmˈbɪɡjuəs",
      Definition: `<ol><li>Having or expressing more than one possible meaning, causing confusion:<br><em>"The instructions were ambiguous."</em></li></ol>`
    }
  },
  {
    id: "note-3",
    noteTypeId: "nt-cambridge-vocab",
    fields: {
      Word: "benevolent",
      CEFR: "C1",
      PartOfSpeech: "adjective",
      TranscriptionUK: "bəˈnevələnt",
      TranscriptionUS: "bəˈnevələnt",
      Definition: `<ol><li>Kind and helpful; showing goodwill toward others:<br><em>"She was a benevolent ruler."</em></li></ol>`
    }
  },
  {
    id: "note-4",
    noteTypeId: "nt-basic",
    fields: {
      Front: "What is Spaced Repetition?",
      Back: "A learning technique that incorporates increasing intervals of time between subsequent review of previously learned material in order to exploit the psychological spacing effect."
    }
  }
];
