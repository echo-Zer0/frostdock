import { Icons, getIconSvg, getIconBackground } from '../utils/icons.js';
import { storage } from '../storage/storage.js';
import { FaviconService } from '../utils/favicon.js';

export class FolderComponent {
  static renderSquircle(folder, itemsInside) {
    // Show up to 4 mini icons in 2x2 grid
    const previewIcons = itemsInside.slice(0, 4).map(item => {
      const favSrc = !item.isApp && item.url ? FaviconService.getCachedFavicon(item.url) : null;
      return `
        <div class="mini-folder-icon" style="background: ${getIconBackground(item.icon)};">
          ${item.isApp ? getIconSvg(item.icon) : FaviconService.renderIconHtml(favSrc, item.icon || 'defaultWeb', 'mini-favicon-img', item.url)}
        </div>
      `;
    }).join('');

    return `
      <div class="grid-item-wrapper folder-wrapper" data-folder-id="${folder.id}">
        <div class="squircle-folder" data-folder-id="${folder.id}" title="${folder.name}">
          ${previewIcons}
        </div>
        <div class="grid-item-label">${folder.name}</div>
      </div>
    `;
  }

  static async openModal(folderId) {
    const config = await storage.loadConfig();
    const folder = config.folders.find(f => f.id === folderId);
    if (!folder) return;

    const itemsInside = config.websites.filter(w => w.folderId === folderId);

    const overlay = document.getElementById('folder-modal-overlay');
    if (!overlay) return;

    const itemsHtml = itemsInside.map(item => {
      const favSrc = !item.isApp && item.url ? FaviconService.getCachedFavicon(item.url) : null;
      return `
        <div class="grid-item-wrapper folder-inner-item" data-id="${item.id}" data-url="${item.url}">
          <div class="squircle-icon" style="background: ${getIconBackground(item.icon)};">
            <div style="width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;">
              ${item.isApp ? getIconSvg(item.icon) : FaviconService.renderIconHtml(favSrc, item.icon || 'defaultWeb', 'squircle-favicon-img', item.url)}
            </div>
          </div>
          <div class="grid-item-label">${item.name}</div>
        </div>
      `;
    }).join('');

    overlay.innerHTML = `
      <div class="glass-panel modal-window animate-scale-in" style="width: 480px; max-width: 90vw; padding: 28px; text-align: center;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
          <!-- Editable Folder Name -->
          <input 
            type="text" 
            id="folder-title-input" 
            class="glass-input" 
            value="${folder.name}" 
            style="font-size: 20px; font-weight: 700; text-align: center; border: 1px solid transparent; background: transparent;"
            title="Click to rename folder"
          />
          <button id="close-folder-modal-btn" class="glass-btn" style="padding: 6px; border-radius: 50%;">
            ${Icons.close}
          </button>
        </div>

        <!-- Websites Grid Inside Folder -->
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px 14px; margin: 24px 0; min-height: 120px; justify-items: center; align-content: start;">
          ${itemsHtml.length > 0 ? itemsHtml : '<div style="grid-column: span 4; color: var(--text-muted); font-size: 13px; padding: 20px;">Folder is empty</div>'}
        </div>

        <!-- Open All Websites Action Button -->
        <div style="border-top: 1px solid var(--glass-border); padding-top: 18px; margin-top: 10px;">
          <button id="open-all-in-folder-btn" class="glass-btn glass-btn-primary" style="width: 100%; border-radius: 14px;">
            ${Icons.externalLink}
            Open All Websites
          </button>
        </div>
      </div>
    `;

    overlay.classList.add('active');

    // Attach Events
    const closeBtn = document.getElementById('close-folder-modal-btn');
    closeBtn?.addEventListener('click', () => {
      overlay.classList.remove('active');
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
      }
    });

    // Rename Folder Event
    const titleInput = document.getElementById('folder-title-input');
    if (titleInput) {
      const saveName = async () => {
        const newName = titleInput.value.trim();
        if (newName && newName !== folder.name) {
          const cfg = await storage.loadConfig();
          const updatedFolders = cfg.folders.map(f => {
            if (f.id === folderId) {
              return { ...f, name: newName };
            }
            return f;
          });
          await storage.updateConfig({ folders: updatedFolders });
        }
      };

      titleInput.addEventListener('blur', saveName);
      titleInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          titleInput.blur();
        }
      });
    }

    // Open All Websites
    const openAllBtn = document.getElementById('open-all-in-folder-btn');
    if (openAllBtn) {
      openAllBtn.addEventListener('click', () => {
        itemsInside.forEach(item => {
          if (item.url) window.open(item.url, '_blank');
        });
      });
    }

    // Click individual item inside folder
    const itemEls = overlay.querySelectorAll('.folder-inner-item');
    itemEls.forEach(itemEl => {
      itemEl.addEventListener('click', async () => {
        const url = itemEl.getAttribute('data-url');
        const cfg = await storage.loadConfig();
        if (cfg.layout.openInNewTab) {
          window.open(url, '_blank');
        } else {
          window.location.href = url;
        }
      });
    });
  }
}
