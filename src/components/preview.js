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
    this.layout = options.layout || 'flashcard';

    this.onLayoutChange = options.onLayoutChange || (() => {});
    this.onAddNoteData = options.onAddNoteData || (() => {});
    this.onToggleLeftSidebar = options.onToggleLeftSidebar || (() => {});
    this.onToggleRightEditor = options.onToggleRightEditor || (() => {});

    this.flipped = false;
    this.isFullscreen = false;

    this.presets = {
      'computer': { name: '💻 Computer', w: null, h: null },
      'mobile': { name: '📱 Mobile', w: 375, h: 667 },
      'tablet': { name: '📱 Tablet', w: 768, h: 1024 }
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
      <!-- Middle Panel Controls Header (Sub-bar below topbar) -->
      <div class="preview-toolbar">
        <div class="preview-tool-group left-controls">
          <button id="btn-toggle-left-sidebar" class="tool-btn icon-only" title="Toggle Left Sidebar">
            ◧ Left
          </button>

          <label for="layout-select" class="tool-label">Layout:</label>
          <div class="select-wrapper">
            <select id="layout-select" class="tool-select">
              <option value="flashcard" ${this.layout === 'flashcard' ? 'selected' : ''}>🃏 Flashcard (3D Flip)</option>
              <option value="sidebyside" ${this.layout === 'sidebyside' ? 'selected' : ''}>⬛ Side by Side</option>
              <option value="scroll" ${this.layout === 'scroll' ? 'selected' : ''}>📋 Scroll View</option>
            </select>
            <span class="select-arrow">${icons.chevronDown}</span>
          </div>
        </div>

        <div class="preview-tool-group center-controls">
          <label for="viewport-select" class="tool-label">Viewport:</label>
          <div class="select-wrapper">
            <select id="viewport-select" class="tool-select">
              ${Object.entries(this.presets).map(([key, p]) => `
                <option value="${key}">${p.name}</option>
              `).join('')}
            </select>
            <span class="select-arrow">${icons.chevronDown}</span>
          </div>

          <button id="btn-rotate-viewport" class="tool-btn icon-only" title="Rotate Orientation (Portrait / Landscape)" style="display:none;">
            🔄
          </button>

          <span id="zoom-badge" class="zoom-badge">100%</span>
        </div>

        <div class="preview-tool-group right-controls">
          <button id="btn-fullscreen" class="tool-btn icon-only" title="Toggle Fullscreen Preview">
            <span id="fs-icon">${icons.fullscreen}</span>
          </button>

          <button id="btn-toggle-right-editor" class="tool-btn icon-only" title="Toggle Right Editor Panel">
            Right ◨
          </button>
        </div>
      </div>

      <!-- Preview Display Stage -->
      <div id="preview-stage" class="preview-stage">
        <div id="viewport-frame-wrapper" class="viewport-frame-wrapper">
          <div id="viewport-frame" class="viewport-frame" data-viewport="desktop">
            <div id="preview-wrapper" class="preview-wrapper" data-layout="${this.layout}">
              
              <!-- Flashcard View -->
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
              <div id="card-controls" class="card-controls">
                <button class="ctrl-btn" id="btn-show-front">◀ Front</button>
                <button class="ctrl-btn flip-btn" id="btn-flip-card">🔄 Flip Card</button>
                <button class="ctrl-btn" id="btn-show-back">Back ▶</button>
              </div>

              <!-- Side by Side View -->
              <div id="sbs-scene" class="sbs-scene">
                <div class="sbs-column">
                  <div class="sbs-header">◀ FRONT</div>
                  <div class="sbs-card-wrap">
                    <iframe id="iframe-sbs-front" title="SBS Front"></iframe>
                  </div>
                </div>
                <div class="sbs-column">
                  <div class="sbs-header">BACK ▶</div>
                  <div class="sbs-card-wrap">
                    <iframe id="iframe-sbs-back" title="SBS Back"></iframe>
                  </div>
                </div>
              </div>

              <!-- Scroll View -->
              <div id="scroll-scene" class="scroll-scene">
                <div class="scroll-card-wrap">
                  <iframe id="iframe-scroll" title="Scroll View"></iframe>
                </div>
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

    const layoutSelect = this.container.querySelector('#layout-select');
    layoutSelect.addEventListener('change', (e) => {
      this.setLayout(e.target.value);
      this.onLayoutChange(e.target.value);
    });

    const viewportSelect = this.container.querySelector('#viewport-select');
    viewportSelect.addEventListener('change', (e) => {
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

  setLayout(layout) {
    this.layout = layout;
    this.setFlipped(false);

    const layoutSelect = this.container.querySelector('#layout-select');
    if (layoutSelect) layoutSelect.value = layout;

    const wrapper = this.container.querySelector('#preview-wrapper');
    if (wrapper) wrapper.setAttribute('data-layout', layout);

    this.render();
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
      frameWrap.style.width = '100%';
      frameWrap.style.height = '100%';
    } else {
      frame.setAttribute('data-viewport', 'constrained');
      const targetW = this.viewportWidth;
      const targetH = this.viewportHeight;

      frame.style.width = `${targetW}px`;
      frame.style.height = `${targetH}px`;
      frameWrap.style.width = `${targetW}px`;
      frameWrap.style.height = `${targetH}px`;
    }

    this.recalculateScale();
  }

  recalculateScale() {
    const stage = this.container.querySelector('#preview-stage');
    const frame = this.container.querySelector('#viewport-frame');
    const frameWrap = this.container.querySelector('#viewport-frame-wrapper');
    const zoomBadge = this.container.querySelector('#zoom-badge');

    if (!stage || !frame || !frameWrap) return;

    if (this.viewportMode === 'computer' || !this.viewportWidth || !this.viewportHeight) {
      frame.style.transform = 'none';
      if (zoomBadge) zoomBadge.textContent = '100%';
      return;
    }

    const stageRect = stage.getBoundingClientRect();
    const maxW = stageRect.width - 40;
    const maxH = stageRect.height - 40;

    const targetW = this.viewportWidth;
    const targetH = this.viewportHeight;

    let scale = 1;
    if (targetW > maxW || targetH > maxH) {
      const scaleX = maxW / targetW;
      const scaleY = maxH / targetH;
      scale = Math.min(scaleX, scaleY);
    }

    this.scaleFactor = Math.max(scale, 0.25);
    const zoomPercent = Math.round(this.scaleFactor * 100);

    if (zoomBadge) {
      zoomBadge.textContent = `${zoomPercent}%`;
    }

    if (this.scaleFactor < 1) {
      frame.style.transform = `scale(${this.scaleFactor})`;
      frame.style.transformOrigin = 'center center';
      frameWrap.style.width = `${targetW * this.scaleFactor}px`;
      frameWrap.style.height = `${targetH * this.scaleFactor}px`;
    } else {
      frame.style.transform = 'none';
      frameWrap.style.width = `${targetW}px`;
      frameWrap.style.height = `${targetH}px`;
    }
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
      this.writeIframeDoc('#iframe-sbs-front', emptyDoc);
      this.writeIframeDoc('#iframe-sbs-back', emptyDoc);
      this.writeIframeDoc('#iframe-scroll', emptyDoc);

      setTimeout(() => {
        ['#iframe-front', '#iframe-sbs-front', '#iframe-scroll'].forEach(selector => {
          const iframe = this.container.querySelector(selector);
          if (iframe && iframe.contentDocument) {
            const btn = iframe.contentDocument.querySelector('#iframe-add-note-btn');
            if (btn) {
              btn.addEventListener('click', () => {
                this.onAddNoteData();
              });
            }
          }
        });
      }, 100);

      return;
    }

    const fields = this.note.fields || {};
    const frontBody = renderMustache(this.template.frontHtml, fields);
    const backBody = renderMustache(this.template.backHtml, fields, frontBody);

    const frontDoc = generateCardDocument(frontBody, this.css);
    const backDoc = generateCardDocument(backBody, this.css);
    const scrollDoc = generateCardDocument(`
      <div class="scroll-front">${frontBody}</div>
      <hr style="border:none; border-top: 1px dashed rgba(255,255,255,0.2); margin: 20px 0;">
      <div class="scroll-back">${backBody}</div>
    `, this.css);

    this.writeIframeDoc('#iframe-front', frontDoc);
    this.writeIframeDoc('#iframe-back', backDoc);
    this.writeIframeDoc('#iframe-sbs-front', frontDoc);
    this.writeIframeDoc('#iframe-sbs-back', backDoc);
    this.writeIframeDoc('#iframe-scroll', scrollDoc);

    this.recalculateScale();
  }

  writeIframeDoc(selector, docHtml) {
    const iframe = this.container.querySelector(selector);
    if (iframe) {
      iframe.srcdoc = docHtml;
    }
  }
}
