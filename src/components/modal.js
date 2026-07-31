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
          <div class="modal-body" style="gap: 14px; padding: 24px;">
            <p style="font-size: 0.85rem; color: var(--tx-2); margin-bottom: 4px;">Select the format of the file you want to import:</p>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
              <button type="button" id="btn-import-apkg-opt" class="layout-opt-btn" style="padding: 20px 14px;">
                <span style="font-size: 1.8rem; margin-bottom: 8px;">📦</span>
                <strong style="color: var(--tx-1); font-size: 0.9rem; margin-bottom: 2px;">Anki .apkg Deck</strong>
                <span style="font-size: 0.72rem; color: var(--tx-2);">Full Anki deck package</span>
              </button>
              <button type="button" id="btn-import-json-opt" class="layout-opt-btn" style="padding: 20px 14px;">
                <span style="font-size: 1.8rem; margin-bottom: 8px;">📄</span>
                <strong style="color: var(--tx-1); font-size: 0.9rem; margin-bottom: 2px;">Template JSON</strong>
                <span style="font-size: 0.72rem; color: var(--tx-2);">Exported Note Type JSON</span>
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

  // 2. EXPORT MODAL (Choose Template Only vs Full Package with Notes)
  openExportModal(noteType, notesCount = 0, onExportTemplateOnly = () => {}, onExportWithNotes = () => {}) {
    this.container.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <h3>📤 Export "${noteType ? noteType.name : 'Template'}"</h3>
            <button id="modal-close-btn" class="modal-close">✕</button>
          </div>
          <div class="modal-body" style="gap: 14px; padding: 24px;">
            <p style="font-size: 0.85rem; color: var(--tx-2); margin-bottom: 4px;">
              Choose what to export for <strong>${noteType ? noteType.name : ''}</strong> 
              (${noteType && noteType.cardTemplates ? noteType.cardTemplates.length : 0} templates, ${notesCount} notes):
            </p>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
              <button type="button" id="btn-export-tmpl-opt" class="layout-opt-btn" style="padding: 20px 14px;">
                <span style="font-size: 1.8rem; margin-bottom: 8px;">🎨</span>
                <strong style="color: var(--tx-1); font-size: 0.9rem; margin-bottom: 2px;">Template Only</strong>
                <span style="font-size: 0.72rem; color: var(--tx-2);">Schema, HTML & CSS (.json)</span>
              </button>
              <button type="button" id="btn-export-full-opt" class="layout-opt-btn" style="padding: 20px 14px;">
                <span style="font-size: 1.8rem; margin-bottom: 8px;">📦</span>
                <strong style="color: var(--tx-1); font-size: 0.9rem; margin-bottom: 2px;">Full Deck JSON</strong>
                <span style="font-size: 0.72rem; color: var(--tx-2);">Template + ${notesCount} Notes Data</span>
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

    this.container.querySelector('#btn-export-tmpl-opt').addEventListener('click', () => {
      this.close();
      onExportTemplateOnly();
    });

    this.container.querySelector('#btn-export-full-opt').addEventListener('click', () => {
      this.close();
      onExportWithNotes();
    });
  }

  // 3. ADD NOTE MODAL (SPACIOUS & LARGE FOR EASY EDITING)
  openAddNote(fieldsList = [], onSave = () => {}) {
    const fields = fieldsList.length > 0 ? fieldsList : ['Front', 'Back'];
    
    this.container.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-card large-modal">
          <div class="modal-header">
            <h3>✨ Add New Note Data</h3>
            <button id="modal-close-btn" class="modal-close">✕</button>
          </div>
          <form id="note-form" class="modal-body large-body">
            ${fields.map(field => `
              <div class="form-group">
                <label for="field-${field}">${field}</label>
                ${field.toLowerCase().includes('definition') || field.toLowerCase().includes('back') || field.toLowerCase().includes('example') || field.toLowerCase().includes('content') || field.toLowerCase().includes('text')
                  ? `<textarea id="field-${field}" name="${field}" rows="5" class="form-input spacious-input" placeholder="Enter ${field} content..."></textarea>`
                  : `<input type="text" id="field-${field}" name="${field}" class="form-input" placeholder="Enter ${field}..." />`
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

  // 4. EDIT NOTE MODAL (SPACIOUS & LARGE FOR EASY EDITING)
  openEditNote(note, fieldsList = [], onSave = () => {}) {
    const fields = fieldsList.length > 0 ? fieldsList : Object.keys(note.fields || {});
    const existingValues = note.fields || {};

    this.container.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-card large-modal">
          <div class="modal-header">
            <h3>✏️ Edit Note Record Data</h3>
            <button id="modal-close-btn" class="modal-close">✕</button>
          </div>
          <form id="note-edit-form" class="modal-body large-body">
            ${fields.map(field => {
              const val = existingValues[field] || '';
              const isLong = field.toLowerCase().includes('definition') || field.toLowerCase().includes('back') || field.toLowerCase().includes('example') || field.toLowerCase().includes('content') || val.length > 40 || val.includes('\n') || val.includes('<');
              return `
                <div class="form-group">
                  <label for="field-${field}">${field}</label>
                  ${isLong
                    ? `<textarea id="field-${field}" name="${field}" rows="6" class="form-input spacious-input">${val.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</textarea>`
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

  // 5. ADD NOTE TYPE MODAL
  openAddNoteType(onSave = () => {}) {
    let fields = ['Front', 'Back'];

    const renderFieldsList = () => {
      const listEl = this.container.querySelector('#modal-fields-list');
      if (!listEl) return;
      listEl.innerHTML = fields.map((f, idx) => `
        <div class="field-item-row">
          <span class="field-index-badge">#${idx + 1}</span>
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
                <label class="form-section-label">Note Fields Schema</label>
                <button type="button" id="btn-add-field-row" class="ed-btn secondary" style="padding: 3px 10px; font-size: 0.72rem;">
                  ${icons.plus} Add Field
                </button>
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
        css: '',
        cardTemplates: [
          {
            id: `card-${Date.now()}-1`,
            name: 'Card 1',
            frontHtml: `{{${cleanedFields[0]}}}`,
            backHtml: `{{FrontSide}}\n<hr>\n{{${cleanedFields[1] || cleanedFields[0]}}}`
          }
        ]
      });
      this.close();
    });
  }

  // 6. EDIT NOTE TYPE MODAL
  openEditNoteType(noteType, onSave = () => {}) {
    let fields = [...(noteType.fields || ['Front', 'Back'])];

    const renderFieldsList = () => {
      const listEl = this.container.querySelector('#modal-fields-list');
      if (!listEl) return;
      listEl.innerHTML = fields.map((f, idx) => `
        <div class="field-item-row">
          <span class="field-index-badge">#${idx + 1}</span>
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
                <label class="form-section-label">Note Fields Schema</label>
                <button type="button" id="btn-add-field-row" class="ed-btn secondary" style="padding: 3px 10px; font-size: 0.72rem;">
                  ${icons.plus} Add Field
                </button>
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

  // 7. ADD CARD TEMPLATE MODAL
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

  // 8. IN-APP CONFIRM MODAL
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

  // 9. RESTORE MODAL (Trash & Recycle Bin)
  openRestoreModal(trashItems = [], onRestoreItem = () => {}, onRestoreAll = () => {}, onDeletePermanent = () => {}) {
    const hasItems = trashItems.length > 0;

    const renderItemList = (items) => {
      if (items.length === 0) {
        return `
          <div style="text-align: center; padding: 32px 16px; color: var(--tx-3);">
            <div style="font-size: 2.2rem; margin-bottom: 8px;">🗑️</div>
            <div style="font-size: 0.9rem; font-weight: 600; color: var(--tx-2); margin-bottom: 4px;">Trash is Empty</div>
            <div style="font-size: 0.78rem;">Deleted Note Types, Card Templates, or Notes will appear here.</div>
          </div>
        `;
      }

      return `
        <div style="display: flex; flex-direction: column; gap: 8px; max-height: 380px; overflow-y: auto; padding-right: 4px;">
          ${items.map(entry => {
            const timeAgo = new Date(entry.deletedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            let iconStr = icons.note;
            let typeLabel = 'Note Data';
            let title = 'Deleted Note';
            let subtitle = '';

            if (entry.type === 'noteType') {
              iconStr = icons.noteType;
              typeLabel = 'Note Type';
              title = entry.item.name || 'Custom Note Type';
              subtitle = `${entry.item.cardTemplates?.length || 0} templates, ${entry.item.fields?.length || 0} fields`;
            } else if (entry.type === 'cardTemplate') {
              iconStr = icons.cardTemplate;
              typeLabel = 'Card Template';
              title = entry.item.name || 'Card Template';
              subtitle = `Parent: ${entry.meta?.noteTypeName || 'Note Type'}`;
            } else if (entry.type === 'note') {
              iconStr = icons.note;
              typeLabel = 'Note Record';
              const fields = entry.item.fields || {};
              const firstVal = Object.values(fields)[0] || 'Empty note';
              title = (typeof firstVal === 'string' ? firstVal : '').replace(/<[^>]*>/g, '').slice(0, 40) || 'Note Record';
              subtitle = `Parent: ${entry.meta?.noteTypeName || 'Note Type'}`;
            }

            return `
              <div class="side-item" style="justify-content: space-between; padding: 10px 14px; background: var(--bg-panel); border: 1px solid var(--bdr); border-radius: var(--radius-sm);" data-id="${entry.id}">
                <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
                  <span style="color: var(--tx-2); display: flex; align-items: center;">${iconStr}</span>
                  <div style="min-width: 0;">
                    <div style="font-size: 0.82rem; font-weight: 600; color: var(--tx-1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${title}</div>
                    <div style="font-size: 0.7rem; color: var(--tx-3); margin-top: 2px;">
                      <span style="font-weight: 600; color: var(--tx-2);">${typeLabel}</span> • ${subtitle} • ${timeAgo}
                    </div>
                  </div>
                </div>
                <div style="display: flex; align-items: center; gap: 6px; flex-shrink: 0;">
                  <button type="button" class="btn-restore-single ed-btn primary" data-id="${entry.id}" style="padding: 4px 10px; font-size: 0.72rem;">
                    ${icons.restore} Restore
                  </button>
                  <button type="button" class="btn-del-single ed-btn secondary" data-id="${entry.id}" title="Delete Permanently" style="padding: 4px 8px; font-size: 0.72rem; color: var(--danger);">
                    ${icons.trash}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    };

    this.container.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-card large-modal">
          <div class="modal-header">
            <h3>♻️ Restore Deleted Items</h3>
            <button id="modal-close-btn" class="modal-close">✕</button>
          </div>
          <div class="modal-body large-body" style="gap: 16px;">
            <p style="font-size: 0.82rem; color: var(--tx-2);">
              Below are items you deleted. You can restore them individually or all at once. Note that clicking <strong>Reset All Data</strong> in Settings will permanently wipe clean all data and trash.
            </p>

            ${renderItemList(trashItems)}

            <div class="modal-footer" style="margin-top: 8px;">
              <button type="button" id="modal-cancel-btn" class="ed-btn secondary">Close</button>
              ${hasItems ? `
                <button type="button" id="modal-restore-all-btn" class="ed-btn primary">
                  ${icons.restore} Restore All (${trashItems.length})
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `;

    this.container.style.display = 'block';

    this.container.querySelector('#modal-close-btn').addEventListener('click', () => this.close());
    this.container.querySelector('#modal-cancel-btn').addEventListener('click', () => this.close());

    if (hasItems) {
      const restoreAllBtn = this.container.querySelector('#modal-restore-all-btn');
      if (restoreAllBtn) {
        restoreAllBtn.addEventListener('click', () => {
          onRestoreAll();
          this.close();
        });
      }

      this.container.querySelectorAll('.btn-restore-single').forEach(btn => {
        btn.addEventListener('click', () => {
          const trashId = btn.dataset.id;
          onRestoreItem(trashId);
          this.close();
        });
      });

      this.container.querySelectorAll('.btn-del-single').forEach(btn => {
        btn.addEventListener('click', () => {
          const trashId = btn.dataset.id;
          onDeletePermanent(trashId);
          this.close();
        });
      });
    }
  }

  // 10. ABOUT CREATOR MODAL
  openAboutCreatorModal() {
    this.container.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <h3>👤 About the Creator</h3>
            <button id="modal-close-btn" class="modal-close">✕</button>
          </div>
          <div class="modal-body" style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; padding: 32px 24px; text-align: center; width: 100%; box-sizing: border-box;">
            <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%;">
              <div style="width: 76px; height: 76px; border-radius: 50%; background: linear-gradient(135deg, var(--bg-raised), var(--bg-panel)); border: 1px solid var(--bdr-strong); display: flex; align-items: center; justify-content: center; font-size: 2.3rem; box-shadow: var(--shadow);">
                🚀
              </div>
              <div>
                <h4 style="font-size: 1.35rem; font-weight: 800; color: var(--tx-1); margin: 0 0 4px 0;">Pranjal Dewangan</h4>
                <div style="display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 4px;">
                  <span style="font-size: 0.78rem; font-weight: 600; color: var(--tx-3); text-transform: uppercase; letter-spacing: 0.08em;">Founder & Creator</span>
                  <span style="font-size: 0.75rem; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: var(--bg-raised); color: var(--accent); border: 1px solid var(--bdr-strong);">v1.0</span>
                </div>
              </div>
            </div>

            <p style="font-size: 0.88rem; color: var(--tx-2); line-height: 1.65; margin: 0 auto; max-width: 380px; text-align: center;">
              Anki Card Viewer is a modern web application built for flashcard creators, students, and developers to design, test, and preview custom Anki card templates live.
            </p>

            <a href="https://pranjal-dew.github.io/" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 6px; padding: 8px 18px; border-radius: 8px; background: var(--bg-raised); border: 1px solid var(--bdr-strong); color: var(--accent); font-size: 0.84rem; font-weight: 600; text-decoration: none; transition: background 0.2s ease;">
              🌐 Founder's Website
            </a>

            <div class="modal-footer" style="margin-top: 6px; width: 100%; justify-content: center;">
              <button type="button" id="modal-cancel-btn" class="ed-btn primary" style="padding: 8px 32px;">Close</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.container.style.display = 'block';

    this.container.querySelector('#modal-close-btn').addEventListener('click', () => this.close());
    this.container.querySelector('#modal-cancel-btn').addEventListener('click', () => this.close());
  }
}
