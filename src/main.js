import './style.css';
import {
  initStorage,
  getAllNoteTypes,
  saveNoteType,
  deleteNoteType,
  getAllNotes,
  saveNote,
  saveNotesBatch,
  deleteNote,
  getSetting,
  setSetting,
  clearAllData
} from './db/store.js';
import { Topbar } from './components/topbar.js';
import { Sidebar } from './components/sidebar.js';
import { CardPreview } from './components/preview.js';
import { TemplateEditor } from './components/editor.js';
import { AppModal } from './components/modal.js';
import { parseApkgFile } from './importer/apkg.js';

class App {
  constructor() {
    this.noteTypes = [];
    this.notes = [];

    this.activeNoteTypeId = null;
    this.activeCardTemplateId = null;
    this.activeNoteId = null;
    this.theme = 'dark';
    this.editorTheme = 'dark';

    this.topbar = null;
    this.sidebar = null;
    this.preview = null;
    this.editor = null;
    this.modal = null;
  }

  async start() {
    await initStorage();

    this.noteTypes = await getAllNoteTypes();
    this.notes = await getAllNotes();

    const savedNTId = await getSetting('activeNoteTypeId', this.noteTypes[0]?.id);
    const savedCardId = await getSetting('activeCardTemplateId', null);
    const savedNoteId = await getSetting('activeNoteId', null);
    this.theme = await getSetting('appTheme', 'dark');
    this.editorTheme = await getSetting('editorTheme', 'dark');

    if (!['dark', 'light'].includes(this.theme)) this.theme = 'dark';
    if (!['dark', 'light'].includes(this.editorTheme)) this.editorTheme = 'dark';

    this.applyTheme(this.theme);

    this.activeNoteTypeId = this.noteTypes.find(nt => nt.id === savedNTId) ? savedNTId : (this.noteTypes[0]?.id || null);

    const activeNT = this.getActiveNoteType();
    const cardTemplates = activeNT ? (activeNT.cardTemplates || []) : [];
    this.activeCardTemplateId = cardTemplates.find(c => c.id === savedCardId) ? savedCardId : (cardTemplates[0]?.id || null);

    const filteredNotes = this.notes.filter(n => n.noteTypeId === this.activeNoteTypeId);
    this.activeNoteId = filteredNotes.find(n => n.id === savedNoteId) ? savedNoteId : (filteredNotes[0]?.id || null);

    this.initComponents();
    this.updateAll();
  }

  applyTheme(themeName) {
    this.theme = themeName;
    document.documentElement.setAttribute('data-theme', themeName);
    setSetting('appTheme', themeName);
  }

  applyEditorTheme(themeName) {
    this.editorTheme = themeName;
    setSetting('editorTheme', themeName);
    if (this.editor) {
      this.editor.setEditorTheme(themeName);
    }
  }

  getActiveNoteType() {
    return this.noteTypes.find(nt => nt.id === this.activeNoteTypeId) || this.noteTypes[0] || null;
  }

  getActiveCardTemplate() {
    const nt = this.getActiveNoteType();
    if (!nt || !nt.cardTemplates) return null;
    return nt.cardTemplates.find(ct => ct.id === this.activeCardTemplateId) || nt.cardTemplates[0] || null;
  }

  getActiveNote() {
    const filtered = this.notes.filter(n => n.noteTypeId === this.activeNoteTypeId);
    return filtered.find(n => n.id === this.activeNoteId) || filtered[0] || null;
  }

  initComponents() {
    const topbarContainer = document.querySelector('#topbar');
    const sidebarContainer = document.querySelector('#sidebar');
    const previewContainer = document.querySelector('#main-preview');
    const editorContainer = document.querySelector('#editor-panel-container');
    const modalContainer = document.querySelector('#modal-mount');
    const appEl = document.querySelector('#app');

    // Create hidden file input elements for imports
    let apkgInput = document.querySelector('#file-apkg-input');
    if (!apkgInput) {
      apkgInput = document.createElement('input');
      apkgInput.type = 'file';
      apkgInput.id = 'file-apkg-input';
      apkgInput.accept = '.apkg';
      apkgInput.style.display = 'none';
      document.body.appendChild(apkgInput);
    }

    let jsonInput = document.querySelector('#file-json-input');
    if (!jsonInput) {
      jsonInput = document.createElement('input');
      jsonInput.type = 'file';
      jsonInput.id = 'file-json-input';
      jsonInput.accept = '.json';
      jsonInput.style.display = 'none';
      document.body.appendChild(jsonInput);
    }

    apkgInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        this.handleImportApkg(file);
        apkgInput.value = '';
      }
    });

    jsonInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        this.handleImportTemplate(file);
        jsonInput.value = '';
      }
    });

    // 1. MODAL
    this.modal = new AppModal(modalContainer);

    // 2. TOPBAR
    this.topbar = new Topbar(topbarContainer, {
      activeTheme: this.theme,
      editorTheme: this.editorTheme,
      onThemeChange: (newTheme) => this.applyTheme(newTheme),
      onEditorThemeChange: (newTheme) => this.applyEditorTheme(newTheme),
      onImport: () => {
        this.modal.openImportModal(
          () => apkgInput.click(),
          () => jsonInput.click()
        );
      },
      onExportTemplate: () => this.handleExportActiveTemplate(),
      onResetDatabase: () => {
        this.modal.openConfirm(
          'Reset All Data',
          'Are you sure you want to delete all note types, card templates, and notes, and restore the initial tutorial data? This action cannot be undone.',
          async () => {
            await clearAllData();
            window.location.reload();
          }
        );
      }
    });

    // 3. SIDEBAR
    this.sidebar = new Sidebar(sidebarContainer, {
      noteTypes: this.noteTypes,
      notes: this.notes,
      activeNoteTypeId: this.activeNoteTypeId,
      activeCardTemplateId: this.activeCardTemplateId,
      activeNoteId: this.activeNoteId,

      onSelectNoteType: (id) => this.selectNoteType(id),
      onSelectCardTemplate: (id) => this.selectCardTemplate(id),
      onSelectNote: (id) => this.selectNote(id),

      onAddNoteType: () => this.handleOpenAddNoteTypeModal(),
      onEditNoteType: (id) => this.handleOpenEditNoteTypeModal(id),
      onDeleteNoteType: (id) => this.handleDeleteNoteType(id),

      onAddCardTemplate: () => this.handleOpenAddCardTemplateModal(),
      onDeleteCardTemplate: (id) => this.handleDeleteCardTemplate(id),

      onAddNote: () => this.handleOpenAddNoteModal(),
      onEditNote: (id) => this.handleOpenEditNoteModal(id),
      onDeleteNote: (id) => this.handleDeleteNote(id)
    });

    // 4. PREVIEW
    this.preview = new CardPreview(previewContainer, {
      template: this.getActiveCardTemplate(),
      css: this.getActiveNoteType()?.css || '',
      note: this.getActiveNote(),
      onAddNoteData: () => this.handleOpenAddNoteModal(),
      onToggleLeftSidebar: () => {
        appEl.classList.toggle('hide-sidebar');
        if (this.preview) this.preview.recalculateScale();
      },
      onToggleRightEditor: () => {
        appEl.classList.toggle('hide-editor');
        if (this.preview) this.preview.recalculateScale();
      }
    });

    // 5. EDITOR
    this.editor = new TemplateEditor(editorContainer, {
      noteType: this.getActiveNoteType(),
      cardTemplate: this.getActiveCardTemplate(),
      editorTheme: this.editorTheme,

      onSave: (updatedNT, updatedCard) => this.handleSaveEditorChanges(updatedNT, updatedCard),
      onChange: (liveNT, liveCard) => this.handleLiveEditorChanges(liveNT, liveCard)
    });
  }

  updateAll() {
    const nt = this.getActiveNoteType();
    const ct = this.getActiveCardTemplate();
    const note = this.getActiveNote();

    this.sidebar.updateData({
      noteTypes: this.noteTypes,
      notes: this.notes,
      activeNoteTypeId: this.activeNoteTypeId,
      activeCardTemplateId: this.activeCardTemplateId,
      activeNoteId: this.activeNoteId
    });

    this.preview.updateData(ct, nt?.css || '', note);

    if (nt && ct) {
      this.editor.setData(nt, ct);
    }
  }

  async selectNoteType(id) {
    this.activeNoteTypeId = id;
    await setSetting('activeNoteTypeId', id);

    const nt = this.getActiveNoteType();
    const cardTemplates = nt ? (nt.cardTemplates || []) : [];
    this.activeCardTemplateId = cardTemplates[0]?.id || null;
    await setSetting('activeCardTemplateId', this.activeCardTemplateId);

    const filteredNotes = this.notes.filter(n => n.noteTypeId === id);
    this.activeNoteId = filteredNotes[0]?.id || null;
    await setSetting('activeNoteId', this.activeNoteId);

    this.updateAll();
  }

  async selectCardTemplate(id) {
    this.activeCardTemplateId = id;
    await setSetting('activeCardTemplateId', id);
    this.updateAll();
  }

  async selectNote(id) {
    this.activeNoteId = id;
    await setSetting('activeNoteId', id);
    this.updateAll();
  }

  handleLiveEditorChanges(liveNT, liveCard) {
    const note = this.getActiveNote();
    this.preview.updateData(liveCard, liveNT?.css || '', note);
  }

  async handleSaveEditorChanges(updatedNT, updatedCard) {
    const nt = this.getActiveNoteType();
    if (!nt) return;

    const cardIdx = (nt.cardTemplates || []).findIndex(c => c.id === updatedCard.id);
    if (cardIdx !== -1) {
      nt.cardTemplates[cardIdx] = updatedCard;
    }
    nt.name = updatedNT.name || nt.name;
    nt.css = updatedNT.css;

    await saveNoteType(nt);
    const ntIdx = this.noteTypes.findIndex(t => t.id === nt.id);
    if (ntIdx !== -1) this.noteTypes[ntIdx] = nt;

    this.updateAll();
  }

  handleOpenAddNoteTypeModal() {
    this.modal.openAddNoteType(async (newNT) => {
      await saveNoteType(newNT);
      this.noteTypes.push(newNT);
      await this.selectNoteType(newNT.id);
    });
  }

  handleOpenEditNoteTypeModal(id) {
    const nt = this.noteTypes.find(t => t.id === id);
    if (!nt) return;

    this.modal.openEditNoteType(nt, async (updatedNT) => {
      await saveNoteType(updatedNT);
      const idx = this.noteTypes.findIndex(t => t.id === id);
      if (idx !== -1) this.noteTypes[idx] = updatedNT;
      this.updateAll();
    });
  }

  handleDeleteNoteType(id) {
    const nt = this.noteTypes.find(t => t.id === id);
    if (!nt) return;

    this.modal.openConfirm(
      'Delete Note Type',
      `Are you sure you want to delete Note Type "${nt.name}" and all its card templates?`,
      async () => {
        await deleteNoteType(id);
        this.noteTypes = this.noteTypes.filter(t => t.id !== id);
        this.activeNoteTypeId = this.noteTypes[0]?.id || null;
        await setSetting('activeNoteTypeId', this.activeNoteTypeId);
        await this.selectNoteType(this.activeNoteTypeId);
      }
    );
  }

  handleOpenAddCardTemplateModal() {
    const nt = this.getActiveNoteType();
    if (!nt) return;

    const defaultName = `Card ${nt.cardTemplates.length + 1}`;
    this.modal.openAddCardTemplate(defaultName, async (cardName) => {
      const newCard = {
        id: `card-${Date.now()}`,
        name: cardName,
        frontHtml: `<div style="text-align:center; padding: 20px;">\n  <h2>{{${nt.fields[0] || 'Front'}}}</h2>\n</div>`,
        backHtml: `{{FrontSide}}\n<hr>\n<div style="text-align:center; padding: 20px;">\n  <div>{{${nt.fields[1] || 'Back'}}}</div>\n</div>`
      };

      nt.cardTemplates.push(newCard);
      await saveNoteType(nt);

      this.activeCardTemplateId = newCard.id;
      await setSetting('activeCardTemplateId', newCard.id);
      this.updateAll();
    });
  }

  handleDeleteCardTemplate(id) {
    const nt = this.getActiveNoteType();
    if (!nt || nt.cardTemplates.length <= 1) {
      alert('Note Type must have at least one Card Template!');
      return;
    }

    const card = nt.cardTemplates.find(c => c.id === id);
    this.modal.openConfirm(
      'Delete Card Template',
      `Delete card template "${card ? card.name : ''}"?`,
      async () => {
        nt.cardTemplates = nt.cardTemplates.filter(c => c.id !== id);
        await saveNoteType(nt);
        this.activeCardTemplateId = nt.cardTemplates[0]?.id || null;
        await setSetting('activeCardTemplateId', this.activeCardTemplateId);
        this.updateAll();
      }
    );
  }

  handleOpenAddNoteModal() {
    const nt = this.getActiveNoteType();
    if (!nt) return;
    this.modal.openAddNote(nt.fields || ['Front', 'Back'], async (noteData) => {
      const newNote = {
        ...noteData,
        noteTypeId: this.activeNoteTypeId
      };
      await saveNote(newNote);
      this.notes.unshift(newNote);
      await this.selectNote(newNote.id);
    });
  }

  handleOpenEditNoteModal(id) {
    const note = this.notes.find(n => n.id === id);
    if (!note) return;
    const nt = this.getActiveNoteType();
    const fields = nt ? nt.fields : Object.keys(note.fields || {});

    this.modal.openEditNote(note, fields, async (updatedNote) => {
      await saveNote(updatedNote);
      const idx = this.notes.findIndex(n => n.id === id);
      if (idx !== -1) this.notes[idx] = updatedNote;
      this.updateAll();
    });
  }

  handleDeleteNote(id) {
    const note = this.notes.find(n => n.id === id);
    const fields = note ? note.fields : {};
    const title = fields.Title || fields.Word || fields.Front || 'this note';

    this.modal.openConfirm(
      'Delete Note',
      `Are you sure you want to delete note "${title}"?`,
      async () => {
        await deleteNote(id);
        this.notes = this.notes.filter(n => n.id !== id);
        if (this.activeNoteId === id) {
          const filtered = this.notes.filter(n => n.noteTypeId === this.activeNoteTypeId);
          this.activeNoteId = filtered[0]?.id || null;
          await setSetting('activeNoteId', this.activeNoteId);
        }
        this.updateAll();
      }
    );
  }

  handleExportActiveTemplate() {
    const nt = this.getActiveNoteType();
    if (!nt) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(nt, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${nt.name.toLowerCase().replace(/\s+/g, '-')}-notetype.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }

  handleImportTemplate(file) {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const importedNT = JSON.parse(e.target.result);
        if (!importedNT.name || !importedNT.cardTemplates) {
          throw new Error('Invalid Note Type JSON format.');
        }
        importedNT.id = `imported-nt-${Date.now()}`;
        importedNT.isBuiltin = false;
        await saveNoteType(importedNT);
        this.noteTypes.push(importedNT);
        await this.selectNoteType(importedNT.id);
        alert(`Note Type "${importedNT.name}" imported successfully!`);
      } catch (err) {
        alert(`Failed to import Note Type: ${err.message}`);
      }
    };
    reader.readAsText(file);
  }

  async handleImportApkg(file) {
    try {
      const { noteTypes, notes } = await parseApkgFile(file);

      if (noteTypes.length > 0) {
        for (const nt of noteTypes) {
          await saveNoteType(nt);
          const existingIdx = this.noteTypes.findIndex(t => t.id === nt.id);
          if (existingIdx !== -1) this.noteTypes[existingIdx] = nt;
          else this.noteTypes.push(nt);
        }
      }

      if (notes.length > 0) {
        await saveNotesBatch(notes);
        this.notes = [...notes, ...this.notes];
        this.activeNoteId = notes[0].id;
      }

      if (noteTypes.length > 0) {
        await this.selectNoteType(noteTypes[0].id);
      } else {
        this.updateAll();
      }

      alert(`Imported ${notes.length} notes and ${noteTypes.length} Note Types from ${file.name}!`);
    } catch (err) {
      alert(`Error importing .apkg deck: ${err.message}`);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.start();
});
