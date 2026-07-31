import { icons } from '../utils/icons.js';

export class Topbar {
  constructor(containerEl, options = {}) {
    this.container = containerEl;
    this.onImport = options.onImport || (() => {});
    this.onExportTemplate = options.onExportTemplate || (() => {});
    this.onRestore = options.onRestore || (() => {});
    this.onAboutCreator = options.onAboutCreator || (() => {});
    this.onThemeChange = options.onThemeChange || (() => {});
    this.onEditorThemeChange = options.onEditorThemeChange || (() => {});
    this.onResetDatabase = options.onResetDatabase || (() => {});

    this.activeTheme = options.activeTheme || 'dark';
    this.editorTheme = options.editorTheme || 'dark';

    this._panelOpen = false;
    this.initDOM();
  }

  initDOM() {
    this.container.innerHTML = `
      <div class="topbar-left">
        <div class="top-btn-group">
          <button id="btn-top-import" class="top-action-btn primary" title="Import Anki Deck or Template JSON">
            ${icons.upload} Import
          </button>
          <button id="btn-top-export" class="top-action-btn outline" title="Export Active Template as JSON">
            ${icons.download} Export
          </button>
        </div>
      </div>

      <!-- CENTERED BRAND TITLE -->
      <div class="brand-center">
        <div class="brand-name">Anki Card Viewer</div>
      </div>

      <div class="topbar-right">
        <!-- ABOUT CREATOR BUTTON -->
        <button id="btn-top-about" class="top-action-btn outline" title="About Creator">${icons.user} About the Creator</button>

        <!-- RESTORE BUTTON -->
        <button id="btn-top-restore" class="settings-btn" title="Restore Deleted Items">${icons.recycle}</button>

        <!-- SETTINGS BUTTON -->
        <button id="btn-settings" class="settings-btn" title="Settings">${icons.settings}</button>

        <!-- SETTINGS PANEL -->
        <div id="settings-panel" class="settings-panel">
          <div class="settings-panel-header">Settings</div>

          <div class="settings-section">
            <div class="settings-label">App Theme</div>
            <div class="theme-toggle-pill">
              <button class="theme-pill-btn ${this.activeTheme === 'dark' ? 'active' : ''}" data-theme="dark">
                ${icons.moon} Dark
              </button>
              <button class="theme-pill-btn ${this.activeTheme === 'light' ? 'active' : ''}" data-theme="light">
                ${icons.sun} Light
              </button>
            </div>
          </div>

          <div class="settings-section">
            <div class="settings-label">Code Editor Theme</div>
            <div class="theme-toggle-pill">
              <button class="ed-theme-pill-btn theme-pill-btn ${this.editorTheme === 'dark' ? 'active' : ''}" data-edtheme="dark">
                🌑 Dark Code
              </button>
              <button class="ed-theme-pill-btn theme-pill-btn ${this.editorTheme === 'light' ? 'active' : ''}" data-edtheme="light">
                ☀️ Light Code
              </button>
            </div>
          </div>

          <div class="settings-section">
            <div class="settings-label">Database</div>
            <button id="btn-reset-db" class="ed-btn danger" style="width: 100%; justify-content: center; padding: 8px;">
              ${icons.trash} Reset All Data
            </button>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const settingsBtn = this.container.querySelector('#btn-settings');
    const panel = this.container.querySelector('#settings-panel');

    // Toggle settings panel
    settingsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._panelOpen = !this._panelOpen;
      panel.classList.toggle('open', this._panelOpen);
      settingsBtn.classList.toggle('open', this._panelOpen);
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!panel.contains(e.target) && e.target !== settingsBtn) {
        this._panelOpen = false;
        panel.classList.remove('open');
        settingsBtn.classList.remove('open');
      }
    });

    // App Theme buttons
    panel.querySelectorAll('.theme-toggle-pill button[data-theme]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeTheme = btn.dataset.theme;
        panel.querySelectorAll('.theme-toggle-pill button[data-theme]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.onThemeChange(this.activeTheme);
      });
    });

    // Editor Theme buttons
    panel.querySelectorAll('.ed-theme-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.editorTheme = btn.dataset.edtheme;
        panel.querySelectorAll('.ed-theme-pill-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.onEditorThemeChange(this.editorTheme);
      });
    });

    // Reset database button
    this.container.querySelector('#btn-reset-db').addEventListener('click', () => {
      this._panelOpen = false;
      panel.classList.remove('open');
      settingsBtn.classList.remove('open');
      this.onResetDatabase();
    });

    // Import / Export / Restore buttons
    this.container.querySelector('#btn-top-import').addEventListener('click', () => {
      this.onImport();
    });

    this.container.querySelector('#btn-top-export').addEventListener('click', () => {
      this.onExportTemplate();
    });

    this.container.querySelector('#btn-top-restore').addEventListener('click', () => {
      this.onRestore();
    });

    this.container.querySelector('#btn-top-about').addEventListener('click', () => {
      this.onAboutCreator();
    });
  }
}
