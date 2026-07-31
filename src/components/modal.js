import { icons } from '../utils/icons.js';

export class AppModal {
  constructor(containerEl) {
    this.container = containerEl;
  }

  close() {
    this.container.style.display = 'none';
    this.container.innerHTML = '';
  }

  // 1. IMPORT MODAL (Choose .apkg or .json)
  openImportModal(onImportApkg = () => {}, onImportJson = () => {}) {
    this.container.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <h3>📥 Import File</h3>
            <button id="modal-close-btn" class="modal-close">✕</button>
          </div>
          <div class="modal-body" style="gap: 12px; padding: 24px;">
            <p style="font-size: 0.85rem; color: var(--tx-2); margin-bottom: 6px;">Select the format of the file you want to import:</p>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
              <button type="button" id="btn-import-apkg-opt" class="layout-opt-btn" style="padding: 16px 12px;">
                <span style="font-size: 1.6rem; margin-bottom: 6px;">📦</span>
                <strong style="color: var(--tx-1); font-size: 0.85rem;">Anki .apkg Deck</strong>
                <span style="font-size: 0.7rem; color: var(--tx-3); margin-top: 4px;">Full Anki deck package</span>
              </button>
              <button type="button" id="btn-import-json-opt" class="layout-opt-btn" style="padding: 16px 12px;">
                <span style="font-size: 1.6rem; margin-bottom: 6px;">📄</span>
                <strong style="color: var(--tx-1); font-size: 0.85rem;">Template JSON</strong>
                <span style="font-size: 0.7rem; color: var(--tx-3); margin-top: 4px;">Exported Note Type JSON</span>
              </button>
            </div>
            <div class="modal-footer" style="margin-top: 10px;">
              <button type="button" id="modal-cancel-btn" class="ed-btn secondary">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.container.style.display = 'block';

    this.container.querySelector('#modal-close-btn').addEventListener('click', () => this.close());
    this.container.querySelector('#modal-cancel-btn').addEventListener('click', () => this.close());

    this.container.querySelector('#btn-import-apkg-opt').addEventListener('click', () => {
      this.close();
      onImportApkg();
    });

    this.container.querySelector('#btn-import-json-opt').addEventListener('click', () => {
      this.close();
      onImportJson();
    });
  }

  // 2. ADD NOTE MODAL
  openAddNote(fieldsList = [], onSave = () => {}) {
    const fields = fieldsList.length > 0 ? fieldsList : ['Front', 'Back'];
    
    this.container.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <h3>✨ Add New Note</h3>
            <button id="modal-close-btn" class="modal-close">✕</button>
          </div>
          <form id="note-form" class="modal-body">
            ${fields.map(field => `
              <div class="form-group">
                <label for="field-${field}">${field}</label>
                ${field.toLowerCase().includes('definition') || field.toLowerCase().includes('back') || field.toLowerCase().includes('example') || field.toLowerCase().includes('content')
                  ? `<textarea id="field-${field}" name="${field}" rows="3" class="form-input"></textarea>`
                  : `<input type="text" id="field-${field}" name="${field}" class="form-input" />`
                }
              </div>
            `).join('')}
            <div class="modal-footer">
              <button type="button" id="modal-cancel-btn" class="ed-btn secondary">Cancel</button>
              <button type="submit" class="ed-btn primary">Save Note</button>
            </div>
          </form>
        </div>
      </div>
    `;

    this.container.style.display = 'block';

    const form = this.container.querySelector('#note-form');
    this.container.querySelector('#modal-close-btn').addEventListener('click', () => this.close());
    this.container.querySelector('#modal-cancel-btn').addEventListener('click', () => this.close());

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const fieldData = {};
      for (const [key, value] of formData.entries()) {
        fieldData[key] = value;
      }
      onSave({
        id: `note-${Date.now()}`,
        fields: fieldData,
        createdAt: Date.now()
      });
      this.close();
    });
  }

  // 3. EDIT NOTE MODAL
  openEditNote(note, fieldsList = [], onSave = () => {}) {
    const fields = fieldsList.length > 0 ? fieldsList : Object.keys(note.fields || {});
    const existingValues = note.fields || {};

    this.container.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <h3>✏️ Edit Note Record</h3>
            <button id="modal-close-btn" class="modal-close">✕</button>
          </div>
          <form id="note-edit-form" class="modal-body">
            ${fields.map(field => {
              const val = existingValues[field] || '';
              const isLong = field.toLowerCase().includes('definition') || field.toLowerCase().includes('back') || field.toLowerCase().includes('example') || field.toLowerCase().includes('content') || val.length > 50 || val.includes('\n');
              return `
                <div class="form-group">
                  <label for="field-${field}">${field}</label>
                  ${isLong
                    ? `<textarea id="field-${field}" name="${field}" rows="3" class="form-input">${val.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</textarea>`
                    : `<input type="text" id="field-${field}" name="${field}" class="form-input" value="${val.replace(/"/g, '&quot;')}" />`
                  }
                </div>
              `;
            }).join('')}
            <div class="modal-footer">
              <button type="button" id="modal-cancel-btn" class="ed-btn secondary">Cancel</button>
              <button type="submit" class="ed-btn primary">Save Changes</button>
            </div>
          </form>
        </div>
      </div>
    `;

    this.container.style.display = 'block';

    const form = this.container.querySelector('#note-edit-form');
    this.container.querySelector('#modal-close-btn').addEventListener('click', () => this.close());
    this.container.querySelector('#modal-cancel-btn').addEventListener('click', () => this.close());

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const updatedFields = {};
      for (const [key, value] of formData.entries()) {
        updatedFields[key] = value;
      }

      onSave({
        ...note,
        fields: updatedFields
      });
      this.close();
    });
  }

  // 4. ADD / EDIT NOTE TYPE MODAL
  openAddNoteType(onSave = () => {}) {
    let fields = ['Front', 'Back'];

    const renderFieldsList = () => {
      const listEl = this.container.querySelector('#modal-fields-list');
      if (!listEl) return;
      listEl.innerHTML = fields.map((f, idx) => `
        <div class="field-item-row">
          <input type="text" data-index="${idx}" class="form-input field-name-input" value="${f}" placeholder="Field name" />
          ${fields.length > 1 ? `<button type="button" class="del-field-chip-btn" data-index="${idx}" title="Remove Field">${icons.trash}</button>` : ''}
        </div>
      `).join('');

      listEl.querySelectorAll('.field-name-input').forEach(input => {
        input.addEventListener('input', (e) => {
          const idx = parseInt(e.target.dataset.index, 10);
          fields[idx] = e.target.value;
        });
      });

      listEl.querySelectorAll('.del-field-chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.dataset.index, 10);
          fields.splice(idx, 1);
          renderFieldsList();
        });
      });
    };

    this.container.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <h3>🧬 Create New Note Type</h3>
            <button id="modal-close-btn" class="modal-close">✕</button>
          </div>
          <form id="nt-form" class="modal-body">
            <div class="form-group">
              <label for="nt-name">Note Type Name</label>
              <input type="text" id="nt-name" required placeholder="e.g. Japanese Vocab, Medical Cards" class="form-input" value="Custom Note Type" />
            </div>

            <div class="form-group">
              <div class="form-label-row">
                <label>Define Note Fields</label>
                <button type="button" id="btn-add-field-row" class="chip-add-btn">+ Add Field</button>
              </div>
              <div id="modal-fields-list" class="modal-fields-list"></div>
            </div>

            <div class="modal-footer">
              <button type="button" id="modal-cancel-btn" class="ed-btn secondary">Cancel</button>
              <button type="submit" class="ed-btn primary">Create Note Type</button>
            </div>
          </form>
        </div>
      </div>
    `;

    this.container.style.display = 'block';
    renderFieldsList();

    this.container.querySelector('#modal-close-btn').addEventListener('click', () => this.close());
    this.container.querySelector('#modal-cancel-btn').addEventListener('click', () => this.close());

    this.container.querySelector('#btn-add-field-row').addEventListener('click', () => {
      fields.push(`Field ${fields.length + 1}`);
      renderFieldsList();
    });

    const form = this.container.querySelector('#nt-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ntName = this.container.querySelector('#nt-name').value.trim();
      const cleanedFields = fields.map(f => f.trim()).filter(Boolean);

      if (!ntName) {
        alert('Please enter a Note Type name.');
        return;
      }
      if (cleanedFields.length === 0) {
        alert('Please add at least one field.');
        return;
      }

      onSave({
        id: `nt-${Date.now()}`,
        name: ntName,
        isBuiltin: false,
        fields: cleanedFields,
        css: `body { background: transparent; color: inherit; font-family: system-ui, sans-serif; padding: 20px; text-align: center; }\n.front-text { font-size: 1.6rem; color: #38bdf8; }\n.back-text { font-size: 1.1rem; color: #e2e8f0; margin-top: 12px; }`,
        cardTemplates: [
          {
            id: `card-${Date.now()}-1`,
            name: 'Card 1',
            frontHtml: `<div class="front-text">{{${cleanedFields[0]}}}</div>`,
            backHtml: `{{FrontSide}}\n<hr>\n<div class="back-text">{{${cleanedFields[1] || cleanedFields[0]}}}</div>`
          }
        ]
      });
      this.close();
    });
  }

  openEditNoteType(noteType, onSave = () => {}) {
    let fields = [...(noteType.fields || ['Front', 'Back'])];

    const renderFieldsList = () => {
      const listEl = this.container.querySelector('#modal-fields-list');
      if (!listEl) return;
      listEl.innerHTML = fields.map((f, idx) => `
        <div class="field-item-row">
          <input type="text" data-index="${idx}" class="form-input field-name-input" value="${f}" placeholder="Field name" />
          ${fields.length > 1 ? `<button type="button" class="del-field-chip-btn" data-index="${idx}" title="Remove Field">${icons.trash}</button>` : ''}
        </div>
      `).join('');

      listEl.querySelectorAll('.field-name-input').forEach(input => {
        input.addEventListener('input', (e) => {
          const idx = parseInt(e.target.dataset.index, 10);
          fields[idx] = e.target.value;
        });
      });

      listEl.querySelectorAll('.del-field-chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.dataset.index, 10);
          fields.splice(idx, 1);
          renderFieldsList();
        });
      });
    };

    this.container.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <h3>✏️ Edit Note Type</h3>
            <button id="modal-close-btn" class="modal-close">✕</button>
          </div>
          <form id="nt-edit-form" class="modal-body">
            <div class="form-group">
              <label for="nt-name">Note Type Name</label>
              <input type="text" id="nt-name" required class="form-input" value="${noteType.name.replace(/"/g, '&quot;')}" />
            </div>

            <div class="form-group">
              <div class="form-label-row">
                <label>Manage Fields</label>
                <button type="button" id="btn-add-field-row" class="chip-add-btn">+ Add Field</button>
              </div>
              <div id="modal-fields-list" class="modal-fields-list"></div>
            </div>

            <div class="modal-footer">
              <button type="button" id="modal-cancel-btn" class="ed-btn secondary">Cancel</button>
              <button type="submit" class="ed-btn primary">Save Changes</button>
            </div>
          </form>
        </div>
      </div>
    `;

    this.container.style.display = 'block';
    renderFieldsList();

    this.container.querySelector('#modal-close-btn').addEventListener('click', () => this.close());
    this.container.querySelector('#modal-cancel-btn').addEventListener('click', () => this.close());

    this.container.querySelector('#btn-add-field-row').addEventListener('click', () => {
      fields.push(`Field ${fields.length + 1}`);
      renderFieldsList();
    });

    const form = this.container.querySelector('#nt-edit-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ntName = this.container.querySelector('#nt-name').value.trim();
      const cleanedFields = fields.map(f => f.trim()).filter(Boolean);

      if (!ntName) return;
      if (cleanedFields.length === 0) return;

      onSave({
        ...noteType,
        name: ntName,
        fields: cleanedFields
      });
      this.close();
    });
  }

  // 5. ADD CARD TEMPLATE MODAL
  openAddCardTemplate(defaultName = 'Card 2', onSave = () => {}) {
    this.container.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <h3>🃏 Add Card Template</h3>
            <button id="modal-close-btn" class="modal-close">✕</button>
          </div>
          <form id="card-form" class="modal-body">
            <div class="form-group">
              <label for="card-name">Card Template Name</label>
              <input type="text" id="card-name" required placeholder="e.g. Reverse (Back -> Front)" class="form-input" value="${defaultName}" />
            </div>

            <div class="modal-footer">
              <button type="button" id="modal-cancel-btn" class="ed-btn secondary">Cancel</button>
              <button type="submit" class="ed-btn primary">Add Card Template</button>
            </div>
          </form>
        </div>
      </div>
    `;

    this.container.style.display = 'block';

    this.container.querySelector('#modal-close-btn').addEventListener('click', () => this.close());
    this.container.querySelector('#modal-cancel-btn').addEventListener('click', () => this.close());

    const form = this.container.querySelector('#card-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const cardName = this.container.querySelector('#card-name').value.trim();
      if (!cardName) return;

      onSave(cardName);
      this.close();
    });
  }

  // 6. IN-APP CONFIRM MODAL
  openConfirm(title = 'Confirm Action', message = 'Are you sure?', onConfirm = () => {}) {
    this.container.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <h3>⚠️ ${title}</h3>
            <button id="modal-close-btn" class="modal-close">✕</button>
          </div>
          <div class="modal-body">
            <p style="font-size: 0.85rem; color: var(--tx-2); line-height: 1.5;">${message}</p>
            <div class="modal-footer">
              <button type="button" id="modal-cancel-btn" class="ed-btn secondary">Cancel</button>
              <button type="button" id="modal-confirm-btn" class="ed-btn danger">Delete</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.container.style.display = 'block';

    this.container.querySelector('#modal-close-btn').addEventListener('click', () => this.close());
    this.container.querySelector('#modal-cancel-btn').addEventListener('click', () => this.close());

    this.container.querySelector('#modal-confirm-btn').addEventListener('click', () => {
      onConfirm();
      this.close();
    });
  }
}
