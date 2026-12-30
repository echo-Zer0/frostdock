// Custom Right-Click Context Menu Component
import { Icons } from '../utils/icons.js';
import { storage } from '../storage/storage.js';
import { websiteModal } from '../modals/websiteModal.js';
import { menuDrawer } from '../modals/menuDrawer.js';

export class ContextMenuComponent {
  constructor() {
    this.menuEl = null;
    this.targetItem = null;
  }

  init() {
    this.menuEl = document.getElementById('custom-context-menu');
    if (!this.menuEl) return;

    // Attach to document
    document.addEventListener('contextmenu', (e) => {
      // Don't show inside inputs, modals, or category tab buttons
      if (e.target.closest('input') || e.target.closest('textarea') || e.target.closest('.modal-window') || e.target.closest('.center-tab-btn')) {
        return;
      }

      e.preventDefault();
      this.targetItem = e.target.closest('.grid-item-wrapper');
      this.renderMenu(e.clientX, e.clientY);
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (this.menuEl && !this.menuEl.contains(e.target)) {
        this.hide();
      }
    });
  }

  renderMenu(x, y) {
    if (!this.menuEl) return;

    let itemsHtml = '';

    if (this.targetItem) {
      const siteId = this.targetItem.getAttribute('data-id');
      const folderId = this.targetItem.getAttribute('data-folder-id');

      if (siteId) {
        // Right-clicked a Website
        itemsHtml = `
          <div class="context-menu-item" id="ctx-open-newtab">
            ${Icons.externalLink} <span>Open in New Tab</span>
          </div>
          <div class="context-menu-item" id="ctx-edit-site">
            ${Icons.edit} <span>Edit Website</span>
          </div>
          <div class="context-menu-divider"></div>
          <div class="context-menu-item" id="ctx-delete-site" style="color: #f87171;">
            ${Icons.trash} <span>Delete Website</span>
          </div>
        `;
      } else if (folderId) {
        // Right-clicked a Folder
        itemsHtml = `
          <div class="context-menu-item" id="ctx-open-folder">
            ${Icons.externalLink} <span>Open Folder</span>
          </div>
          <div class="context-menu-item" id="ctx-rename-folder">
            ${Icons.edit} <span>Rename Folder</span>
          </div>
          <div class="context-menu-divider"></div>
          <div class="context-menu-item" id="ctx-delete-folder" style="color: #f87171;">
            ${Icons.trash} <span>Delete Folder</span>
          </div>
        `;
        
      }
    } else {
      // Right-clicked on background canvas (Reference Screenshot 10: Create Website, Search, Wallpapers, etc.)
      itemsHtml = `
        <div class="context-menu-item" id="ctx-add-site">
          <span>+ Create Website</span>
        </div>
        <div class="context-menu-item" id="ctx-create-folder">
          ${Icons.folder} <span>Create Folder</span>
        </div>
        <div class="context-menu-divider"></div>
        <div class="context-menu-item" id="ctx-open-wallpapers">
          ${Icons.wallpapers} <span>Wallpapers</span>
        </div>
        <div class="context-menu-item" id="ctx-open-widgets">
          ${Icons.widgets} <span>Widgets</span>
        </div>
        <div class="context-menu-item" id="ctx-open-settings">
          ${Icons.settings} <span>Settings</span>
        </div>
      `;
    }

    this.menuEl.innerHTML = itemsHtml;

    // Adjust position to stay inside viewport
    const menuWidth = 195;
    const menuHeight = 220;
    const posX = Math.min(x, window.innerWidth - menuWidth - 10);
    const posY = Math.min(y, window.innerHeight - menuHeight - 10);

    this.menuEl.style.left = `${posX}px`;
    this.menuEl.style.top = `${posY}px`;
    this.menuEl.classList.add('active');

    this.attachItemEvents();
  }

  hide() {
    if (this.menuEl) {
      this.menuEl.classList.remove('active');
    }
  }

  attachItemEvents() {
    // Background canvas actions
    document.getElementById('ctx-add-site')?.addEventListener('click', () => {
      this.hide();
      websiteModal.open();
    });

    document.getElementById('ctx-create-folder')?.addEventListener('click', async () => {
      this.hide();
      const config = await storage.loadConfig();
      const newFolder = {
        id: `folder-${Date.now()}`,
        name: 'New Folder',
        icon: 'folder',
        page: config.layout.activePage || 0,
        order: config.folders.length + 20
      };
      config.folders.push(newFolder);
      await storage.saveConfig(config);
    });

    document.getElementById('ctx-open-wallpapers')?.addEventListener('click', () => {
      this.hide();
      menuDrawer.openSubpanel('wallpapers');
    });

    document.getElementById('ctx-open-widgets')?.addEventListener('click', () => {
      this.hide();
      menuDrawer.openSubpanel('widgets');
    });

    document.getElementById('ctx-open-settings')?.addEventListener('click', () => {
      this.hide();
      menuDrawer.openSubpanel('settings');
    });

    // Item-specific actions
    if (this.targetItem) {
      const siteId = this.targetItem.getAttribute('data-id');
      const folderId = this.targetItem.getAttribute('data-folder-id');
      const url = this.targetItem.getAttribute('data-url');

      document.getElementById('ctx-open-newtab')?.addEventListener('click', () => {
        this.hide();
        if (url) window.open(url, '_blank');
      });

      document.getElementById('ctx-edit-site')?.addEventListener('click', () => {
        this.hide();
        if (siteId) websiteModal.open(siteId);
      });

      document.getElementById('ctx-delete-site')?.addEventListener('click', async () => {
        this.hide();
        if (!siteId) return;
        const config = await storage.loadConfig();
        config.websites = config.websites.filter(w => w.id !== siteId);
        await storage.saveConfig(config);
      });

      document.getElementById('ctx-open-folder')?.addEventListener('click', () => {
        this.hide();
        if (folderId) this.targetItem.click();
      });

      document.getElementById('ctx-rename-folder')?.addEventListener('click', () => {
        this.hide();
        if (folderId) this.targetItem.click();
      });

      document.getElementById('ctx-delete-folder')?.addEventListener('click', async () => {
        this.hide();
        if (!folderId) return;
        const config = await storage.loadConfig();
        // Unpack websites inside the folder
        config.websites = config.websites.map(w => {
          if (w.folderId === folderId) {
            return { ...w, folderId: null };
          }
          return w;
        });
        config.folders = config.folders.filter(f => f.id !== folderId);
        await storage.saveConfig(config);
      });
    }
  }
}

export const contextMenu = new ContextMenuComponent();
