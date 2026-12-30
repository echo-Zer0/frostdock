// Add / Edit Website Modal Component with Automatic Favicon Resolution
import { Icons, getIconSvg, detectIconKeyFromUrl } from '../utils/icons.js';
import { storage } from '../storage/storage.js';
import { FaviconService } from '../utils/favicon.js';

export class WebsiteModal {
  constructor() {
    this.overlay = null;
    this.editingSiteId = null;
    this.resolvedFavicon = null;
  }

  async open(siteId = null) {
    this.overlay = document.getElementById('website-modal-overlay');
    if (!this.overlay) return;

    this.editingSiteId = siteId;
    const config = await storage.loadConfig();
    let currentSite = { name: '', url: '', icon: 'defaultWeb', folderId: '', favicon: null };

    if (siteId) {
      const found = config.websites.find(w => w.id === siteId);
      if (found) currentSite = { ...found };
    }

    this.resolvedFavicon = currentSite.url ? FaviconService.getCachedFavicon(currentSite.url) : null;

    const folderOptionsHtml = `
      <option value="">None (Main Screen)</option>
      ${config.folders.map(f => `
        <option value="${f.id}" ${currentSite.folderId === f.id ? 'selected' : ''}>${f.name}</option>
      `).join('')}
    `;

    this.overlay.innerHTML = `
      <div class="glass-panel modal-window animate-scale-in" style="width: 440px; max-width: 90vw; padding: 28px; border-radius: 24px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            ${Icons.plus}
            <span style="font-weight: 700; font-size: 18px; color: #fff;">${siteId ? 'Edit Website' : 'Add Website'}</span>
          </div>
          <button id="close-webmodal-btn" class="glass-btn" style="padding: 6px; border-radius: 50%;">
            ${Icons.close}
          </button>
        </div>

        <form id="website-form" style="display: flex; flex-direction: column; gap: 16px;">
          <div>
            <label style="display: block; font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px;">Website Name</label>
            <input type="text" id="web-name-input" class="glass-input" placeholder="e.g. GitHub" value="${currentSite.name}" required autofocus />
          </div>

          <div>
            <label style="display: block; font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px;">Website URL</label>
            <input type="url" id="web-url-input" class="glass-input" placeholder="https://github.com" value="${currentSite.url}" required />
          </div>

          <!-- Favicon Automatic Resolution Preview Box -->
          <div style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; background: rgba(0, 240, 255, 0.06); border: 1px solid rgba(0, 240, 255, 0.2); border-radius: 14px;">
            <div id="web-favicon-preview" style="width: 36px; height: 36px; border-radius: 10px; background: rgba(0, 0, 0, 0.35); display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0;">
              ${FaviconService.renderIconHtml(this.resolvedFavicon, currentSite.icon || 'defaultWeb', 'squircle-favicon-img', currentSite.url)}
            </div>
            <div>
              <div style="font-size: 13px; font-weight: 600; color: #fff;" id="web-favicon-status-title">Automatic Favicon</div>
              <div style="font-size: 11px; color: var(--text-muted);" id="web-favicon-status-desc">
                ${this.resolvedFavicon ? 'Favicon ready' : 'Enter URL to automatically fetch website favicon'}
              </div>
            </div>
          </div>

          <div>
            <label style="display: block; font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px;">Folder (Optional)</label>
            <select id="web-folder-select" class="glass-input">
              ${folderOptionsHtml}
            </select>
          </div>

          <div style="display: flex; gap: 12px; margin-top: 10px;">
            <button type="button" id="cancel-webmodal-btn" class="glass-btn" style="flex: 1;">Cancel</button>
            <button type="submit" class="glass-btn glass-btn-primary" style="flex: 1;">${siteId ? 'Save Changes' : 'Add Website'}</button>
          </div>
        </form>
      </div>
    `;

    this.overlay.classList.add('active');
    this.attachEvents();
  }

  attachEvents() {
    const form = document.getElementById('website-form');
    const closeBtn = document.getElementById('close-webmodal-btn');
    const cancelBtn = document.getElementById('cancel-webmodal-btn');
    const urlInput = document.getElementById('web-url-input');
    const previewBox = document.getElementById('web-favicon-preview');
    const statusDesc = document.getElementById('web-favicon-status-desc');

    const close = () => {
      this.overlay.classList.remove('active');
    };

    closeBtn?.addEventListener('click', close);
    cancelBtn?.addEventListener('click', close);

    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) close();
    });

    let debounceTimer = null;
    urlInput?.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(async () => {
        const url = urlInput.value.trim();
        if (url && url.length > 2) {
          const detectedIcon = detectIconKeyFromUrl(url);
          statusDesc.textContent = 'Fetching favicon...';
          const favicon = await FaviconService.getFavicon(url, null, true);
          this.resolvedFavicon = favicon;
          if (favicon) {
            previewBox.innerHTML = `<img src="${favicon}" style="width: 28px; height: 28px; border-radius: 6px; object-fit: contain;" onerror="this.style.display='none';" />`;
            statusDesc.textContent = 'Favicon detected from website';
          } else {
            previewBox.innerHTML = getIconSvg(detectedIcon);
            statusDesc.textContent = detectedIcon !== 'defaultWeb' ? `Matched ${detectedIcon} icon` : 'Using clean fallback icon';
          }
        }
      }, 300);
    });

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('web-name-input').value.trim();
      let url = document.getElementById('web-url-input').value.trim();
      const folderId = document.getElementById('web-folder-select').value || null;

      if (!name || !url) return;

      const normalizedKey = FaviconService.getCacheKey(url);
      if (normalizedKey && !url.startsWith('http://') && !url.startsWith('https://')) {
        url = normalizedKey;
      } else if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = `https://${url}`;
      }

      const detectedIcon = detectIconKeyFromUrl(url);

      if (!this.resolvedFavicon) {
        this.resolvedFavicon = await FaviconService.getFavicon(url, null, true);
      }

      const config = await storage.loadConfig();

      if (this.editingSiteId) {
        // Edit
        config.websites = config.websites.map(w => {
          if (w.id === this.editingSiteId) {
            const updated = {
              ...w,
              name,
              url,
              icon: detectedIcon !== 'defaultWeb' ? detectedIcon : (w.icon || 'defaultWeb'),
              folderId
            };
            if (updated.favicon && updated.favicon.startsWith('blob:')) {
              delete updated.favicon;
            }
            return updated;
          }
          return w;
        });
      } else {
        // Add
        const newSite = {
          id: `web-${Date.now()}`,
          name,
          url,
          icon: detectedIcon || 'defaultWeb',
          folderId,
          page: config.layout.activePage || 0,
          order: config.websites.length + 1
        };
        config.websites.push(newSite);
      }

      await storage.saveConfig(config);
      close();
    });
  }
}

export const websiteModal = new WebsiteModal();
