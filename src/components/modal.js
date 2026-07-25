import { icons } from '../utils/icons.js';

export class AppModal {
  constructor(containerEl) {
    this.container = containerEl;
  }

  close() {
    this.container.style.display = 'none';
    this.container.innerHTML = '';
  }

  // 1. ADD NOTE MODAL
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
                ${field.toLowerCase().includes('definition') || field.toLowerCase().includes('back') || field.toLowerCase().includes('example')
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

  // 2. ADD NOTE TYPE MODAL (with custom fields management)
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
        css: `body { background: #0f172a; color: #f8fafc; font-family: system-ui, sans-serif; padding: 20px; text-align: center; }\n.front-text { font-size: 1.6rem; color: #38bdf8; }\n.back-text { font-size: 1.1rem; color: #e2e8f0; margin-top: 12px; }`,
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

  // 3. ADD CARD TEMPLATE MODAL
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

  // 4. ADD FIELD MODAL
  openAddField(onSave = () => {}) {
    this.container.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <h3>➕ Add Field to Note Type</h3>
            <button id="modal-close-btn" class="modal-close">✕</button>
          </div>
          <form id="field-form" class="modal-body">
            <div class="form-group">
              <label for="field-name-input">New Field Name</label>
              <input type="text" id="field-name-input" required placeholder="e.g. Audio, Example, Notes" class="form-input" />
            </div>

            <div class="modal-footer">
              <button type="button" id="modal-cancel-btn" class="ed-btn secondary">Cancel</button>
              <button type="submit" class="ed-btn primary">Add Field</button>
            </div>
          </form>
        </div>
      </div>
    `;

    this.container.style.display = 'block';

    this.container.querySelector('#modal-close-btn').addEventListener('click', () => this.close());
    this.container.querySelector('#modal-cancel-btn').addEventListener('click', () => this.close());

    const form = this.container.querySelector('#field-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = this.container.querySelector('#field-name-input').value.trim();
      if (name) {
        onSave(name);
        this.close();
      }
    });
  }

  // 5. IN-APP CONFIRM MODAL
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
