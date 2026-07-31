import { EditorView, basicSetup } from 'codemirror';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { oneDark } from '@codemirror/theme-one-dark';
import { icons } from '../utils/icons.js';

// Custom dark theme matching the pure neutral grey palette
const darkCodeMirrorTheme = EditorView.theme({
  "&": {
    backgroundColor: "#181818 !important",
    color: "#f0f0f0 !important",
    height: "100%"
  },
  ".cm-content": {
    caretColor: "#ffffff !important"
  },
  ".cm-cursor, .cm-dropCursor": {
    borderLeftColor: "#ffffff !important"
  },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": {
    backgroundColor: "rgba(255, 255, 255, 0.15) !important"
  },
  ".cm-gutters": {
    backgroundColor: "#141414 !important",
    color: "#666666 !important",
    borderRight: "1px solid rgba(255, 255, 255, 0.08) !important"
  },
  ".cm-activeLine": {
    backgroundColor: "rgba(255, 255, 255, 0.04) !important"
  },
  ".cm-activeLineGutter": {
    backgroundColor: "rgba(255, 255, 255, 0.08) !important",
    color: "#ffffff !important"
  }
}, { dark: true });

// Custom light theme matching the soft neutral grey palette
const lightCodeMirrorTheme = EditorView.theme({
  "&": {
    backgroundColor: "#ffffff !important",
    color: "#18181b !important",
    height: "100%"
  },
  ".cm-content": {
    caretColor: "#18181b !important"
  },
  ".cm-cursor, .cm-dropCursor": {
    borderLeftColor: "#18181b !important"
  },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": {
    backgroundColor: "rgba(0, 0, 0, 0.1) !important"
  },
  ".cm-gutters": {
    backgroundColor: "#f4f4f5 !important",
    color: "#a1a1aa !important",
    borderRight: "1px solid rgba(0, 0, 0, 0.08) !important"
  },
  ".cm-activeLine": {
    backgroundColor: "rgba(0, 0, 0, 0.03) !important"
  },
  ".cm-activeLineGutter": {
    backgroundColor: "rgba(0, 0, 0, 0.06) !important",
    color: "#18181b !important"
  }
}, { dark: false });

export class TemplateEditor {
  constructor(containerEl, options = {}) {
    this.container = containerEl;
    this.noteType = options.noteType || null;
    this.cardTemplate = options.cardTemplate || null;
    this.editorTheme = options.editorTheme || 'dark';

    this.onSave = options.onSave || (() => {});
    this.onChange = options.onChange || (() => {});

    this.activeTab = 'front'; // 'front', 'back', 'css'
    this.editorView = null;
    this.drafts = {
      frontHtml: '',
      backHtml: '',
      css: ''
    };

    this.debounceTimer = null;
    this.initDOM();
  }

  initDOM() {
    this.container.innerHTML = `
      <div class="editor-panel">
        <div class="editor-header">
          <div class="editor-title-row">
            <input type="text" id="card-tmpl-name-input" class="tmpl-name-input" placeholder="Card Template Name" />
            <button id="btn-save-tmpl" class="ed-btn primary">${icons.save} Save</button>
          </div>

          <div class="editor-tabs">
            <button class="ed-tab active" data-tab="front">Front Template</button>
            <button class="ed-tab" data-tab="back">Back Template</button>
            <button class="ed-tab" data-tab="css">Styling (CSS)</button>
          </div>
        </div>

        <div class="editor-body">
          <div id="codemirror-mount" class="codemirror-mount"></div>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const nameInput = this.container.querySelector('#card-tmpl-name-input');
    nameInput.addEventListener('input', (e) => {
      if (this.cardTemplate) {
        this.cardTemplate.name = e.target.value;
        this.notifyChange();
      }
    });

    this.container.querySelectorAll('.ed-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        this.switchTab(tab.dataset.tab);
      });
    });

    this.container.querySelector('#btn-save-tmpl').addEventListener('click', () => {
      this.save();
    });
  }

  setEditorTheme(theme) {
    this.editorTheme = theme;
    this.mountCodeMirror();
  }

  setData(noteType, cardTemplate) {
    // Destroy previous editor view first so saveCurrentTabDraft doesn't overwrite drafts with old editor contents
    if (this.editorView) {
      this.editorView.destroy();
      this.editorView = null;
    }

    this.noteType = noteType ? JSON.parse(JSON.stringify(noteType)) : null;
    this.cardTemplate = cardTemplate ? JSON.parse(JSON.stringify(cardTemplate)) : null;

    const nameInput = this.container.querySelector('#card-tmpl-name-input');
    const saveBtn = this.container.querySelector('#btn-save-tmpl');
    const tabsContainer = this.container.querySelector('.editor-tabs');
    const mountNode = this.container.querySelector('#codemirror-mount');

    if (!this.noteType || !this.cardTemplate) {
      this.drafts = { frontHtml: '', backHtml: '', css: '' };
      if (nameInput) {
        nameInput.value = '';
        nameInput.disabled = true;
        nameInput.placeholder = 'No Card Template Selected';
      }
      if (saveBtn) saveBtn.style.display = 'none';
      if (tabsContainer) tabsContainer.style.display = 'none';
      if (mountNode) {
        mountNode.innerHTML = `
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: var(--tx-3); padding: 32px 20px; text-align: center;">
            <div style="font-size: 2.5rem; margin-bottom: 12px; opacity: 0.8;">🧬</div>
            <div style="font-size: 0.95rem; font-weight: 700; color: var(--tx-2); margin-bottom: 6px;">No Note Type Selected</div>
            <div style="font-size: 0.78rem; max-width: 260px; line-height: 1.5; color: var(--tx-3);">
              You have deleted all Note Types.<br>Click <strong>+ Type</strong> in the sidebar or <strong>Import</strong> in the topbar to get started!
            </div>
          </div>
        `;
      }
      return;
    }

    if (nameInput) {
      nameInput.disabled = false;
      nameInput.placeholder = 'Card Template Name';
      nameInput.value = this.cardTemplate.name || '';
    }
    if (saveBtn) saveBtn.style.display = 'inline-flex';
    if (tabsContainer) tabsContainer.style.display = 'flex';

    this.drafts = {
      frontHtml: this.cardTemplate.frontHtml || '',
      backHtml: this.cardTemplate.backHtml || '',
      css: this.noteType.css || ''
    };

    this.switchTab(this.activeTab, true);
  }

  switchTab(tabKey, force = false) {
    if (!this.noteType || !this.cardTemplate) return;
    if (this.activeTab === tabKey && !force) return;

    if (this.editorView) {
      this.saveCurrentTabDraft();
    }

    this.activeTab = tabKey;
    this.container.querySelectorAll('.ed-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabKey);
    });

    this.mountCodeMirror();
  }

  saveCurrentTabDraft() {
    if (!this.editorView) return;
    const content = this.editorView.state.doc.toString();
    if (this.activeTab === 'front') this.drafts.frontHtml = content;
    else if (this.activeTab === 'back') this.drafts.backHtml = content;
    else if (this.activeTab === 'css') this.drafts.css = content;
  }

  mountCodeMirror() {
    const mountNode = this.container.querySelector('#codemirror-mount');
    if (!mountNode) return;

    mountNode.innerHTML = '';
    if (this.editorView) {
      this.editorView.destroy();
      this.editorView = null;
    }

    if (!this.noteType || !this.cardTemplate) return;

    let initialDoc = '';
    let languageExtension = html();

    if (this.activeTab === 'front') {
      initialDoc = this.drafts.frontHtml;
      languageExtension = html();
    } else if (this.activeTab === 'back') {
      initialDoc = this.drafts.backHtml;
      languageExtension = html();
    } else if (this.activeTab === 'css') {
      initialDoc = this.drafts.css;
      languageExtension = css();
    }

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        this.saveCurrentTabDraft();
        this.notifyChangeDebounced();
      }
    });

    const activeThemeExtension = this.editorTheme === 'light' ? lightCodeMirrorTheme : [oneDark, darkCodeMirrorTheme];

    this.editorView = new EditorView({
      doc: initialDoc,
      extensions: [
        basicSetup,
        languageExtension,
        activeThemeExtension,
        updateListener,
        EditorView.lineWrapping
      ],
      parent: mountNode
    });
  }

  notifyChangeDebounced() {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.notifyChange();
    }, 300);
  }

  notifyChange() {
    this.saveCurrentTabDraft();
    const updatedNoteType = {
      ...this.noteType,
      css: this.drafts.css
    };
    const updatedCardTemplate = {
      ...this.cardTemplate,
      frontHtml: this.drafts.frontHtml,
      backHtml: this.drafts.backHtml
    };
    this.onChange(updatedNoteType, updatedCardTemplate);
  }

  save() {
    this.saveCurrentTabDraft();
    const updatedNoteType = {
      ...this.noteType,
      css: this.drafts.css
    };
    const updatedCardTemplate = {
      ...this.cardTemplate,
      frontHtml: this.drafts.frontHtml,
      backHtml: this.drafts.backHtml
    };
    this.onSave(updatedNoteType, updatedCardTemplate);
  }
}
