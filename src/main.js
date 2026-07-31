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
  clearAllData,
  moveToTrash,
  getAllTrash,
  deleteTrashItem,
  clearTrash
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
      onRestore: () => this.handleOpenRestoreModal(),
      onAboutCreator: () => this.modal.openAboutCreatorModal(),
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
        await moveToTrash('noteType', nt, { noteTypeName: nt.name });

        // Delete associated notes from DB and state
        const associatedNotes = this.notes.filter(n => n.noteTypeId === id);
        for (const n of associatedNotes) {
          await deleteNote(n.id);
        }
        this.notes = this.notes.filter(n => n.noteTypeId !== id);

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
        frontHtml: `{{${nt.fields[0] || 'Front'}}}`,
        backHtml: `{{FrontSide}}\n<hr>\n{{${nt.fields[1] || 'Back'}}}`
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
        if (card) {
          await moveToTrash('cardTemplate', card, { noteTypeId: nt.id, noteTypeName: nt.name });
        }
        nt.cardTemplates = nt.cardTemplates.filter(c => c.id !== id);
        await saveNoteType(nt);
        this.activeCardTemplateId = nt.cardTemplates[0]?.id || null;
        await setSetting('activeCardTemplateId', nt.cardTemplates[0]?.id || null);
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
    if (!note) return;
    const nt = this.noteTypes.find(t => t.id === note.noteTypeId);
    const fields = note.fields || {};
    const firstVal = Object.values(fields)[0] || '';
    const title = fields.Title || fields.Word || fields.Front || (typeof firstVal === 'string' ? firstVal.replace(/<[^>]*>/g, '').slice(0, 30) : '') || 'this note';

    this.modal.openConfirm(
      'Delete Note',
      `Are you sure you want to delete note "${title}"?`,
      async () => {
        await moveToTrash('note', note, { noteTypeId: note.noteTypeId, noteTypeName: nt?.name || 'Note Type' });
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

  async handleOpenRestoreModal() {
    const trashItems = await getAllTrash();
    this.modal.openRestoreModal(
      trashItems,
      async (trashId) => {
        await this.handleRestoreTrashItem(trashId);
      },
      async () => {
        await this.handleRestoreAllTrash();
      },
      async (trashId) => {
        await deleteTrashItem(trashId);
        this.handleOpenRestoreModal();
      }
    );
  }

  async handleRestoreTrashItem(trashId) {
    const trashItems = await getAllTrash();
    const entry = trashItems.find(t => t.id === trashId);
    if (!entry) return;

    if (entry.type === 'noteType') {
      const restoredNT = entry.item;
      await saveNoteType(restoredNT);
      const existingIdx = this.noteTypes.findIndex(t => t.id === restoredNT.id);
      if (existingIdx !== -1) this.noteTypes[existingIdx] = restoredNT;
      else this.noteTypes.push(restoredNT);
      await this.selectNoteType(restoredNT.id);
    } else if (entry.type === 'cardTemplate') {
      const restoredCard = entry.item;
      let parentNT = this.noteTypes.find(t => t.id === entry.meta?.noteTypeId);
      if (!parentNT) {
        parentNT = this.getActiveNoteType();
      }
      if (parentNT) {
        const existingCard = parentNT.cardTemplates.find(c => c.id === restoredCard.id);
        if (!existingCard) {
          parentNT.cardTemplates.push(restoredCard);
        }
        await saveNoteType(parentNT);
        this.activeCardTemplateId = restoredCard.id;
      }
    } else if (entry.type === 'note') {
      const restoredNote = entry.item;
      await saveNote(restoredNote);
      const existingIdx = this.notes.findIndex(n => n.id === restoredNote.id);
      if (existingIdx !== -1) this.notes[existingIdx] = restoredNote;
      else this.notes.unshift(restoredNote);
      this.activeNoteId = restoredNote.id;
    }

    await deleteTrashItem(trashId);
    this.updateAll();
  }

  async handleRestoreAllTrash() {
    const trashItems = await getAllTrash();
    for (const entry of trashItems) {
      if (entry.type === 'noteType') {
        await saveNoteType(entry.item);
        const idx = this.noteTypes.findIndex(t => t.id === entry.item.id);
        if (idx !== -1) this.noteTypes[idx] = entry.item;
        else this.noteTypes.push(entry.item);
      } else if (entry.type === 'cardTemplate') {
        let parentNT = this.noteTypes.find(t => t.id === entry.meta?.noteTypeId) || this.getActiveNoteType();
        if (parentNT) {
          if (!parentNT.cardTemplates.some(c => c.id === entry.item.id)) {
            parentNT.cardTemplates.push(entry.item);
            await saveNoteType(parentNT);
          }
        }
      } else if (entry.type === 'note') {
        await saveNote(entry.item);
        const idx = this.notes.findIndex(n => n.id === entry.item.id);
        if (idx !== -1) this.notes[idx] = entry.item;
        else this.notes.unshift(entry.item);
      }
    }
    await clearTrash();
    this.updateAll();
  }

  downloadJsonFile(dataObj, filename) {
    const jsonStr = JSON.stringify(dataObj, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  handleExportActiveTemplate() {
    const nt = this.getActiveNoteType();
    if (!nt) return;
    const filteredNotes = this.notes.filter(n => n.noteTypeId === nt.id);

    this.modal.openExportModal(
      nt,
      filteredNotes.length,
      // Option 1: Template Only
      () => {
        const slug = nt.name.toLowerCase().replace(/\s+/g, '-');
        this.downloadJsonFile(nt, `${slug}-template.json`);
      },
      // Option 2: Full Package with Notes
      () => {
        const slug = nt.name.toLowerCase().replace(/\s+/g, '-');
        const fullPackage = {
          ...nt,
          notes: filteredNotes
        };
        this.downloadJsonFile(fullPackage, `${slug}-full-deck.json`);
      }
    );
  }

  handleImportTemplate(file) {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        if (!importedData.name || !importedData.cardTemplates) {
          throw new Error('Invalid Note Type JSON format.');
        }

        const importedNT = {
          id: `imported-nt-${Date.now()}`,
          name: importedData.name,
          isBuiltin: false,
          fields: importedData.fields || ['Front', 'Back'],
          css: importedData.css || '',
          cardTemplates: importedData.cardTemplates || []
        };

        await saveNoteType(importedNT);
        this.noteTypes.push(importedNT);

        // If package includes notes, import notes data too!
        if (Array.isArray(importedData.notes) && importedData.notes.length > 0) {
          const importedNotes = importedData.notes.map(n => ({
            id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            noteTypeId: importedNT.id,
            fields: n.fields || {},
            createdAt: Date.now()
          }));
          await saveNotesBatch(importedNotes);
          this.notes = [...importedNotes, ...this.notes];
        }

        await this.selectNoteType(importedNT.id);
        const notesCountText = Array.isArray(importedData.notes) ? ` and ${importedData.notes.length} notes` : '';
        alert(`Note Type "${importedNT.name}"${notesCountText} imported successfully!`);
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
