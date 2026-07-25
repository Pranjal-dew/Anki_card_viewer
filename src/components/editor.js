import { EditorView, basicSetup } from 'codemirror';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { oneDark } from '@codemirror/theme-one-dark';
import { icons } from '../utils/icons.js';

export class TemplateEditor {
  constructor(containerEl, options = {}) {
    this.container = containerEl;
    this.noteType = options.noteType || null;
    this.cardTemplate = options.cardTemplate || null;

    this.onSave = options.onSave || (() => {});
    this.onChange = options.onChange || (() => {});
    this.onAddField = options.onAddField || (() => {});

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

          <div class="field-chips-row">
            <div id="field-chips" class="field-chips-bar"></div>
            <button id="btn-add-field-schema" class="chip-add-btn" title="Add New Field to Note Type">${icons.plus} Field</button>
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

    this.container.querySelector('#btn-add-field-schema').addEventListener('click', () => {
      const newField = prompt('Enter new field name (e.g. "Audio", "Example", "Notes"):');
      if (newField && newField.trim()) {
        this.onAddField(newField.trim());
      }
    });
  }

  setData(noteType, cardTemplate) {
    this.noteType = noteType ? JSON.parse(JSON.stringify(noteType)) : null;
    this.cardTemplate = cardTemplate ? JSON.parse(JSON.stringify(cardTemplate)) : null;

    if (!this.noteType || !this.cardTemplate) return;

    this.drafts = {
      frontHtml: this.cardTemplate.frontHtml || '',
      backHtml: this.cardTemplate.backHtml || '',
      css: this.noteType.css || ''
    };

    const nameInput = this.container.querySelector('#card-tmpl-name-input');
    if (nameInput) {
      nameInput.value = this.cardTemplate.name || '';
    }

    this.renderFieldChips(this.noteType.fields || []);
    this.switchTab(this.activeTab, true);
  }

  renderFieldChips(fields) {
    const chipsBar = this.container.querySelector('#field-chips');
    if (!chipsBar) return;

    if (!fields || fields.length === 0) {
      chipsBar.innerHTML = `<span class="chips-label">Insert:</span> <span class="no-fields">No fields in Note Type</span>`;
      return;
    }

    chipsBar.innerHTML = `<span class="chips-label">Insert:</span> ` +
      fields.map(f => `<button class="chip-btn" data-field="${f}">+ {{${f}}}</button>`).join('');

    chipsBar.querySelectorAll('.chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.insertTextAtCursor(`{{${btn.dataset.field}}}`);
      });
    });
  }

  switchTab(tabKey, force = false) {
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
    }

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

    this.editorView = new EditorView({
      doc: initialDoc,
      extensions: [
        basicSetup,
        languageExtension,
        oneDark,
        updateListener,
        EditorView.lineWrapping
      ],
      parent: mountNode
    });
  }

  insertTextAtCursor(text) {
    if (!this.editorView) return;
    const selection = this.editorView.state.selection.main;
    this.editorView.dispatch({
      changes: { from: selection.from, to: selection.to, insert: text },
      selection: { anchor: selection.from + text.length }
    });
    this.saveCurrentTabDraft();
    this.notifyChange();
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
