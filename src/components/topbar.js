import { icons } from '../utils/icons.js';

export class Topbar {
  constructor(containerEl, options = {}) {
    this.container = containerEl;
    this.onImportApkg = options.onImportApkg || (() => {});
    this.onImportTemplate = options.onImportTemplate || (() => {});
    this.onExportTemplate = options.onExportTemplate || (() => {});
    this.onThemeChange = options.onThemeChange || (() => {});
    this.activeTheme = options.activeTheme || 'dark-slate';

    this.initDOM();
  }

  initDOM() {
    this.container.innerHTML = `
      <div class="topbar-left">
        <div class="top-btn-group">
          <button id="btn-top-export-json" class="top-action-btn primary" title="Export Active Template as JSON">
            ${icons.download} Export
          </button>
          <button id="btn-top-import-apkg" class="top-action-btn accent" title="Import Anki .apkg Deck Package">
            ${icons.upload} Import .apkg
          </button>
          <button id="btn-top-import-json" class="top-action-btn outline" title="Import Template JSON">
            ${icons.upload} Import JSON
          </button>
        </div>
      </div>

      <!-- CENTERED BRAND LOGO -->
      <div class="brand-center">
        <span class="brand-icon-wrap">${icons.cardTemplate}</span>
        <div class="brand-text">
          <div class="brand-name">Anki Card Studio</div>
          <div class="brand-sub">Template Designer & Deck Viewer</div>
        </div>
      </div>

      <div class="topbar-right">
        <!-- APP THEME SELECTOR -->
        <div class="preview-tool-group">
          <label for="app-theme-select" class="tool-label">Theme:</label>
          <div class="select-wrapper">
            <select id="app-theme-select" class="tool-select">
              <option value="dark-slate" ${this.activeTheme === 'dark-slate' ? 'selected' : ''}>🌌 Dark Slate</option>
              <option value="midnight" ${this.activeTheme === 'midnight' ? 'selected' : ''}>🌑 Midnight OLED</option>
              <option value="emerald" ${this.activeTheme === 'emerald' ? 'selected' : ''}>🌲 Emerald Forest</option>
              <option value="light" ${this.activeTheme === 'light' ? 'selected' : ''}>🍦 Clean White</option>
              <option value="sepia" ${this.activeTheme === 'sepia' ? 'selected' : ''}>📄 Warm Paper</option>
            </select>
            <span class="select-arrow">${icons.chevronDown}</span>
          </div>
        </div>
      </div>

      <input type="file" id="file-apkg-input" accept=".apkg" style="display:none;" />
      <input type="file" id="file-json-input" accept=".json" style="display:none;" />
    `;

    this.bindEvents();
  }

  bindEvents() {
    const apkgInput = this.container.querySelector('#file-apkg-input');
    const jsonInput = this.container.querySelector('#file-json-input');
    const themeSelect = this.container.querySelector('#app-theme-select');

    themeSelect.addEventListener('change', (e) => {
      this.activeTheme = e.target.value;
      this.onThemeChange(this.activeTheme);
    });

    this.container.querySelector('#btn-top-export-json').addEventListener('click', () => {
      this.onExportTemplate();
    });

    this.container.querySelector('#btn-top-import-apkg').addEventListener('click', () => {
      apkgInput.click();
    });

    this.container.querySelector('#btn-top-import-json').addEventListener('click', () => {
      jsonInput.click();
    });

    apkgInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        this.onImportApkg(file);
        apkgInput.value = '';
      }
    });

    jsonInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        this.onImportTemplate(file);
        jsonInput.value = '';
      }
    });
  }
}
