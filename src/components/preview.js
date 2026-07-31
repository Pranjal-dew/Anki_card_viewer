import { icons } from '../utils/icons.js';

export function renderMustache(templateStr, fields, frontSideHtml = '') {
  if (!templateStr) return '';
  let result = templateStr;

  result = result.replace(/\{\{\s*FrontSide\s*\}\}/gi, frontSideHtml);

  result = result.replace(/\{\{\s*#([a-zA-Z0-9_\-\.\s]+)\s*\}\}([\s\S]*?)\{\{\s*\/\1\s*\}\}/g, (_, key, blockContent) => {
    const trimmedKey = key.trim();
    const val = fields[trimmedKey];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return renderMustache(blockContent, fields, frontSideHtml);
    }
    return '';
  });

  result = result.replace(/\{\{\s*\^([a-zA-Z0-9_\-\.\s]+)\s*\}\}([\s\S]*?)\{\{\s*\/\1\s*\}\}/g, (_, key, blockContent) => {
    const trimmedKey = key.trim();
    const val = fields[trimmedKey];
    if (!val || String(val).trim() === '') {
      return renderMustache(blockContent, fields, frontSideHtml);
    }
    return '';
  });

  result = result.replace(/\{\{\s*([a-zA-Z0-9_\-\.\s]+)\s*\}\}/g, (match, key) => {
    const trimmedKey = key.trim();
    if (trimmedKey === 'FrontSide') return frontSideHtml;
    return fields[trimmedKey] !== undefined ? fields[trimmedKey] : '';
  });

  return result;
}

export function generateCardDocument(htmlContent, cssContent) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Lora:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet">
  <style>
    ${cssContent || ''}
  </style>
</head>
<body class="card">
  ${htmlContent || ''}
</body>
</html>`;
}

export class CardPreview {
  constructor(containerEl, options = {}) {
    this.container = containerEl;
    this.template = options.template || null;
    this.css = options.css || '';
    this.note = options.note || null;
    this.layout = 'focus';

    this.onAddNoteData = options.onAddNoteData || (() => {});
    this.onToggleLeftSidebar = options.onToggleLeftSidebar || (() => {});
    this.onToggleRightEditor = options.onToggleRightEditor || (() => {});

    this.flipped = false;
    this.isFullscreen = false;

    this.presets = {
      'computer': { name: 'Computer', icon: icons.desktop,    w: null, h: null },
      'mobile':   { name: 'Mobile',   icon: icons.phone,      w: 375,  h: 667  },
      'tablet':   { name: 'Tablet',   icon: icons.tablet,     w: 768,  h: 1024 }
    };

    this.viewportMode = 'computer';
    this.viewportWidth = null;
    this.viewportHeight = null;
    this.isLandscape = false;
    this.scaleFactor = 1;

    this.resizeObserver = null;

    this.initDOM();
  }

  initDOM() {
    this.container.innerHTML = `
      <!-- Sub-bar Header -->
      <div class="preview-toolbar">
        <div class="preview-tool-group left-controls">
          <button id="btn-toggle-left-sidebar" class="tool-btn icon-only" title="Toggle Left Panel">
            ${icons.sidebarLeft}
          </button>
        </div>

        <!-- CENTERED DEVICE SELECTOR -->
        <div class="preview-tool-group center-controls">
          <label for="device-select" class="tool-label">Device:</label>
          <div class="select-wrapper">
            <select id="device-select" class="tool-select">
              ${Object.entries(this.presets).map(([key, p]) => `
                <option value="${key}">${p.name}</option>
              `).join('')}
            </select>
            <span class="select-arrow">${icons.chevronDown}</span>
          </div>

          <button id="btn-rotate-viewport" class="tool-btn icon-only" title="Rotate Orientation" style="display:none;">
            ${icons.rotate}
          </button>
        </div>

        <div class="preview-tool-group right-controls">
          <button id="btn-fullscreen" class="tool-btn icon-only" title="Toggle Fullscreen">
            <span id="fs-icon">${icons.fullscreen}</span>
          </button>
          <button id="btn-toggle-right-editor" class="tool-btn icon-only" title="Toggle Right Panel">
            ${icons.sidebarRight}
          </button>
        </div>
      </div>

      <!-- Preview Display Stage -->
      <div id="preview-stage" class="preview-stage">
        <div id="viewport-frame-wrapper" class="viewport-frame-wrapper">
          <div id="viewport-frame" class="viewport-frame" data-viewport="desktop">
            <div id="preview-wrapper" class="preview-wrapper" data-layout="focus">

              <!-- Card Display Stage -->
              <div id="card-scene" class="card-scene">
                <div id="card-inner" class="card-inner">
                  <div class="card-face front-face">
                    <iframe id="iframe-front" title="Card Front"></iframe>
                  </div>
                  <div class="card-face back-face">
                    <iframe id="iframe-back" title="Card Back"></iframe>
                  </div>
                </div>
              </div>

              <!-- Card Controls at Bottom -->
              <div id="card-controls" class="card-controls">
                <button class="ctrl-btn" id="btn-show-front">◀ Front</button>
                <button class="ctrl-btn flip-btn" id="btn-flip-card">🔄 Flip Card</button>
                <button class="ctrl-btn" id="btn-show-back">Back ▶</button>
              </div>

            </div>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
    this.applyViewportFrame();
    this.setupResizeObserver();
  }

  bindEvents() {
    this.container.querySelector('#btn-toggle-left-sidebar').addEventListener('click', () => {
      this.onToggleLeftSidebar();
    });

    this.container.querySelector('#btn-toggle-right-editor').addEventListener('click', () => {
      this.onToggleRightEditor();
    });

    const deviceSelect = this.container.querySelector('#device-select');
    deviceSelect.addEventListener('change', (e) => {
      this.setViewportPreset(e.target.value);
    });

    const rotateBtn = this.container.querySelector('#btn-rotate-viewport');
    rotateBtn.addEventListener('click', () => {
      this.toggleOrientation();
    });

    const fsBtn = this.container.querySelector('#btn-fullscreen');
    fsBtn.addEventListener('click', () => this.toggleFullscreen());

    const cardInner = this.container.querySelector('#card-inner');
    if (cardInner) {
      cardInner.addEventListener('click', () => this.toggleFlip());
    }

    this.container.querySelector('#btn-show-front').addEventListener('click', (e) => {
      e.stopPropagation(); this.setFlipped(false);
    });
    this.container.querySelector('#btn-show-back').addEventListener('click', (e) => {
      e.stopPropagation(); this.setFlipped(true);
    });
    this.container.querySelector('#btn-flip-card').addEventListener('click', (e) => {
      e.stopPropagation(); this.toggleFlip();
    });
  }

  setupResizeObserver() {
    const stage = this.container.querySelector('#preview-stage');
    if (stage && window.ResizeObserver) {
      this.resizeObserver = new ResizeObserver(() => {
        this.recalculateScale();
      });
      this.resizeObserver.observe(stage);
    }
  }

  setViewportPreset(key) {
    this.viewportMode = key;
    const preset = this.presets[key] || this.presets['computer'];
    const rotateBtn = this.container.querySelector('#btn-rotate-viewport');

    if (key === 'computer') {
      this.viewportWidth = null;
      this.viewportHeight = null;
      rotateBtn.style.display = 'none';
    } else {
      rotateBtn.style.display = 'inline-flex';
      this.viewportWidth = preset.w;
      this.viewportHeight = preset.h;
    }

    this.isLandscape = false;
    this.applyViewportFrame();
  }

  toggleOrientation() {
    if (this.viewportMode === 'computer') return;
    this.isLandscape = !this.isLandscape;

    const temp = this.viewportWidth;
    this.viewportWidth = this.viewportHeight;
    this.viewportHeight = temp;

    this.applyViewportFrame();
  }

  applyViewportFrame() {
    const frame = this.container.querySelector('#viewport-frame');
    const frameWrap = this.container.querySelector('#viewport-frame-wrapper');
    if (!frame || !frameWrap) return;

    if (this.viewportMode === 'computer' || !this.viewportWidth || !this.viewportHeight) {
      frame.setAttribute('data-viewport', 'desktop');
      frame.style.width = '100%';
      frame.style.height = '100%';
      frame.style.transform = 'none';
      frameWrap.style.width = '100%';
      frameWrap.style.height = '100%';
    } else {
      frame.setAttribute('data-viewport', 'constrained');
      frame.style.width = `${this.viewportWidth}px`;
      frame.style.height = `${this.viewportHeight}px`;
      this.recalculateScale();
    }
  }

  recalculateScale() {
    const stage = this.container.querySelector('#preview-stage');
    const frame = this.container.querySelector('#viewport-frame');
    const frameWrap = this.container.querySelector('#viewport-frame-wrapper');

    if (!stage || !frame || !frameWrap) return;

    if (this.viewportMode === 'computer' || !this.viewportWidth || !this.viewportHeight) {
      frame.style.transform = 'none';
      frameWrap.style.width = '100%';
      frameWrap.style.height = '100%';
      return;
    }

    const stageRect = stage.getBoundingClientRect();
    const padding = 40;
    const maxW = stageRect.width - padding;
    const maxH = stageRect.height - padding;

    const targetW = this.viewportWidth;
    const targetH = this.viewportHeight;

    const scaleX = maxW / targetW;
    const scaleY = maxH / targetH;
    const scale = Math.min(scaleX, scaleY, 1);
    this.scaleFactor = Math.max(scale, 0.2);

    frame.style.transform = `scale(${this.scaleFactor})`;
    frame.style.transformOrigin = 'top center';
    frame.style.width = `${targetW}px`;
    frame.style.height = `${targetH}px`;
    frameWrap.style.width = `${targetW * this.scaleFactor}px`;
    frameWrap.style.height = `${targetH * this.scaleFactor}px`;
  }

  toggleFullscreen() {
    this.isFullscreen = !this.isFullscreen;
    const mainEl = this.container;
    const fsIcon = this.container.querySelector('#fs-icon');

    if (this.isFullscreen) {
      mainEl.classList.add('fullscreen-mode');
      if (fsIcon) fsIcon.innerHTML = icons.fullscreenExit;
    } else {
      mainEl.classList.remove('fullscreen-mode');
      if (fsIcon) fsIcon.innerHTML = icons.fullscreen;
    }

    setTimeout(() => this.recalculateScale(), 100);
  }

  setFlipped(flipped) {
    this.flipped = flipped;
    const cardInner = this.container.querySelector('#card-inner');
    const btnFront = this.container.querySelector('#btn-show-front');
    const btnBack = this.container.querySelector('#btn-show-back');

    if (cardInner) cardInner.classList.toggle('flipped', this.flipped);
    if (btnFront) btnFront.classList.toggle('active', !this.flipped);
    if (btnBack) btnBack.classList.toggle('active', this.flipped);
  }

  toggleFlip() {
    this.setFlipped(!this.flipped);
  }

  updateData(template, css, note) {
    this.template = template;
    this.css = css;
    this.note = note;
    this.render();
  }

  render() {
    if (!this.template) return;

    if (!this.note) {
      const emptyDoc = generateCardDocument(`
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height: 100%; min-height: 250px; text-align:center; padding: 30px;">
          <div style="font-size: 2rem; margin-bottom: 12px; opacity: 0.6;">📝</div>
          <h3 style="margin-bottom: 8px; font-size: 1.1rem; color: var(--tx-1, #f8fafc);">No Note Data Available</h3>
          <p style="font-size: 0.82rem; color: var(--tx-2, #94a3b8); margin-bottom: 18px; max-width: 280px;">There are no notes under this Note Type to preview cards.</p>
          <button id="iframe-add-note-btn" style="padding: 8px 18px; border-radius: 6px; background: #38bdf8; color: #0b0f17; border: none; font-weight: 600; cursor: pointer;">+ Add Note Data</button>
        </div>
      `, `body { background: transparent; color: inherit; font-family: system-ui, sans-serif; }`);

      this.writeIframeDoc('#iframe-front', emptyDoc);
      this.writeIframeDoc('#iframe-back', emptyDoc);

      setTimeout(() => {
        const iframe = this.container.querySelector('#iframe-front');
        if (iframe && iframe.contentDocument) {
          const btn = iframe.contentDocument.querySelector('#iframe-add-note-btn');
          if (btn) btn.addEventListener('click', () => this.onAddNoteData());
        }
      }, 100);

      return;
    }

    const fields = this.note.fields || {};
    const frontBody = renderMustache(this.template.frontHtml, fields);
    const backBody = renderMustache(this.template.backHtml, fields, frontBody);

    const frontDoc = generateCardDocument(frontBody, this.css);
    const backDoc = generateCardDocument(backBody, this.css);

    this.writeIframeDoc('#iframe-front', frontDoc);
    this.writeIframeDoc('#iframe-back', backDoc);

    this.recalculateScale();
  }

  writeIframeDoc(selector, docHtml) {
    const iframe = this.container.querySelector(selector);
    if (iframe) {
      iframe.srcdoc = docHtml;
    }
  }
}
