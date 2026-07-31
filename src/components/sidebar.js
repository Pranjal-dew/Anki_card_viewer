import { icons } from '../utils/icons.js';

export class Sidebar {
  constructor(containerEl, options = {}) {
    this.container = containerEl;
    this.noteTypes = options.noteTypes || [];
    this.notes = options.notes || [];
    
    this.activeNoteTypeId = options.activeNoteTypeId || null;
    this.activeCardTemplateId = options.activeCardTemplateId || null;
    this.activeNoteId = options.activeNoteId || null;

    this.onSelectNoteType = options.onSelectNoteType || (() => {});
    this.onSelectCardTemplate = options.onSelectCardTemplate || (() => {});
    this.onSelectNote = options.onSelectNote || (() => {});

    this.onAddNoteType = options.onAddNoteType || (() => {});
    this.onEditNoteType = options.onEditNoteType || (() => {});
    this.onDeleteNoteType = options.onDeleteNoteType || (() => {});

    this.onAddCardTemplate = options.onAddCardTemplate || (() => {});
    this.onDeleteCardTemplate = options.onDeleteCardTemplate || (() => {});

    this.onAddNote = options.onAddNote || (() => {});
    this.onEditNote = options.onEditNote || (() => {});
    this.onDeleteNote = options.onDeleteNote || (() => {});

    this.initDOM();
  }

  initDOM() {
    this.container.innerHTML = `
      <div class="sidebar-wrapper">
        
        <!-- 1. NOTE TYPES -->
        <div class="side-section note-types-section">
          <div class="side-head">
            <div class="side-head-left">
              <span class="side-icon">${icons.noteType}</span>
              <span class="side-title">Note Types</span>
              <span id="nt-count" class="side-count">0</span>
            </div>
            <button id="btn-side-add-nt" class="side-add-btn" title="Create New Note Type">${icons.plus} Type</button>
          </div>
          <div id="note-types-list" class="side-list"></div>
        </div>

        <!-- 2. NOTES DATA -->
        <div class="side-section notes-section">
          <div class="side-head">
            <div class="side-head-left">
              <span class="side-icon">${icons.note}</span>
              <span class="side-title">Notes Data</span>
              <span id="notes-count" class="side-count">0</span>
            </div>
            <button id="btn-side-add-note" class="side-add-btn primary" title="Add New Note">${icons.plus} Note</button>
          </div>
          <div id="notes-list" class="side-list"></div>
        </div>

        <!-- 3. CARD TEMPLATES -->
        <div class="side-section card-templates-section">
          <div class="side-head">
            <div class="side-head-left">
              <span class="side-icon">${icons.cardTemplate}</span>
              <span class="side-title">Card Templates</span>
              <span id="cards-count" class="side-count">0</span>
            </div>
            <button id="btn-side-add-card" class="side-add-btn" title="Add Card Template">${icons.plus} Card</button>
          </div>
          <div id="cards-list" class="side-list"></div>
        </div>

      </div>
    `;

    this.bindEvents();
    this.render();
  }

  bindEvents() {
    this.container.querySelector('#btn-side-add-nt').addEventListener('click', () => {
      this.onAddNoteType();
    });

    this.container.querySelector('#btn-side-add-card').addEventListener('click', () => {
      this.onAddCardTemplate();
    });

    this.container.querySelector('#btn-side-add-note').addEventListener('click', () => {
      this.onAddNote();
    });
  }

  updateData({ noteTypes, notes, activeNoteTypeId, activeCardTemplateId, activeNoteId }) {
    this.noteTypes = noteTypes || [];
    this.notes = notes || [];
    this.activeNoteTypeId = activeNoteTypeId;
    this.activeCardTemplateId = activeCardTemplateId;
    this.activeNoteId = activeNoteId;
    this.render();
  }

  render() {
    this.renderNoteTypes();
    this.renderNotes();
    this.renderCardTemplates();
  }

  renderNoteTypes() {
    const listEl = this.container.querySelector('#note-types-list');
    const countEl = this.container.querySelector('#nt-count');
    if (!listEl) return;

    countEl.textContent = `${this.noteTypes.length}`;

    if (this.noteTypes.length === 0) {
      listEl.innerHTML = `<div class="empty-side-text">No Note Types.<br>Click <b>+ Type</b> or <b>Import</b> to get started!</div>`;
      return;
    }

    listEl.innerHTML = this.noteTypes.map(nt => {
      const isActive = nt.id === this.activeNoteTypeId;
      return `
        <div class="side-item nt-item ${isActive ? 'active' : ''}" data-id="${nt.id}">
          <span class="item-icon-small">${icons.noteType}</span>
          <div class="item-meta">
            <div class="item-title">${nt.name}</div>
            <div class="item-sub">${nt.fields ? nt.fields.length : 0} fields · ${nt.cardTemplates ? nt.cardTemplates.length : 0} cards</div>
          </div>
          <div class="item-actions">
            <button class="del-item-btn edit-nt-btn" data-id="${nt.id}" title="Edit Note Type Schema">${icons.edit}</button>
            <button class="del-item-btn del-nt-btn" data-id="${nt.id}" title="Delete Note Type">${icons.trash}</button>
          </div>
          ${isActive ? '<span class="active-dot">✓</span>' : ''}
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.nt-item').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('.edit-nt-btn') || e.target.closest('.del-nt-btn')) return;
        const id = el.dataset.id;
        this.onSelectNoteType(id);
      });
    });

    listEl.querySelectorAll('.edit-nt-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        this.onEditNoteType(id);
      });
    });

    listEl.querySelectorAll('.del-nt-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        this.onDeleteNoteType(id);
      });
    });
  }

  renderCardTemplates() {
    const listEl = this.container.querySelector('#cards-list');
    const countEl = this.container.querySelector('#cards-count');
    if (!listEl) return;

    const activeNT = this.noteTypes.find(nt => nt.id === this.activeNoteTypeId);
    const cardTemplates = activeNT ? (activeNT.cardTemplates || []) : [];

    countEl.textContent = `${cardTemplates.length}`;

    if (cardTemplates.length === 0) {
      listEl.innerHTML = `<div class="empty-side-text">No card templates for this note type.</div>`;
      return;
    }

    listEl.innerHTML = cardTemplates.map(ct => {
      const isActive = ct.id === this.activeCardTemplateId;
      return `
        <div class="side-item card-tmpl-item ${isActive ? 'active' : ''}" data-id="${ct.id}">
          <span class="item-icon-small">${icons.cardTemplate}</span>
          <div class="item-meta">
            <div class="item-title">${ct.name}</div>
          </div>
          <div class="item-actions">
            <button class="del-item-btn del-card-btn" data-id="${ct.id}" title="Delete Card Template">${icons.trash}</button>
          </div>
          ${isActive ? '<span class="active-dot">✓</span>' : ''}
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.card-tmpl-item').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('.del-card-btn')) return;
        const id = el.dataset.id;
        this.onSelectCardTemplate(id);
      });
    });

    listEl.querySelectorAll('.del-card-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        this.onDeleteCardTemplate(id);
      });
    });
  }

  renderNotes() {
    const listEl = this.container.querySelector('#notes-list');
    const countEl = this.container.querySelector('#notes-count');
    if (!listEl) return;

    const filteredNotes = this.notes.filter(n => n.noteTypeId === this.activeNoteTypeId);
    countEl.textContent = `${filteredNotes.length}`;

    if (filteredNotes.length === 0) {
      listEl.innerHTML = `<div class="empty-side-text">No notes under this Note Type.<br>Click <b>+ Note</b> to add one!</div>`;
      return;
    }

    listEl.innerHTML = filteredNotes.map(n => {
      const fields = n.fields || {};
      const primaryTitle = fields.Title || fields.Word || fields.Front || fields[Object.keys(fields)[0]] || 'Untitled Note';
      const subTitle = fields.Subtitle || fields.PartOfSpeech || fields.POS || '';
      const isActive = n.id === this.activeNoteId;

      return `
        <div class="side-item note-item ${isActive ? 'active' : ''}" data-id="${n.id}">
          <div class="item-meta">
            <div class="item-title">${primaryTitle}</div>
            ${subTitle ? `<div class="item-sub">${subTitle}</div>` : ''}
          </div>
          <div class="item-actions">
            <button class="del-item-btn edit-note-btn" data-id="${n.id}" title="Edit Note Fields">${icons.edit}</button>
            <button class="del-item-btn del-note-btn" data-id="${n.id}" title="Delete Note">${icons.trash}</button>
          </div>
          ${isActive ? '<span class="active-dot">✓</span>' : ''}
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.note-item').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('.edit-note-btn') || e.target.closest('.del-note-btn')) return;
        const id = el.dataset.id;
        this.onSelectNote(id);
      });
    });

    listEl.querySelectorAll('.edit-note-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        this.onEditNote(id);
      });
    });

    listEl.querySelectorAll('.del-note-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        this.onDeleteNote(id);
      });
    });
  }
}
