// Tabbed Website Center Widget Component with Editable Categories & Automatic Favicons
import { Icons, getIconSvg, detectIconKeyFromUrl } from '../utils/icons.js';
import { storage } from '../storage/storage.js';
import { FaviconService } from '../utils/favicon.js';

export class WebsiteCenterWidget {
  static render(widgetData) {
    const s = widgetData.settings || {};
    const title = s.title || 'Website Center';
    const tabs = s.tabs || [];
    const activeTabName = s.activeTab || (tabs[0] ? tabs[0].name : 'Website');
    const activeTab = tabs.find(t => t.name === activeTabName) || tabs[0] || { name: 'Website', links: [] };

    // Tabs navigation buttons
    const tabsHtml = tabs.map(tab => `
      <button 
        class="center-tab-btn ${tab.name === activeTabName ? 'active' : ''}" 
        data-tab="${tab.name}"
        title="${tab.name} (Right-click to rename or delete)"
      >
        ${tab.name}
      </button>
    `).join('');

    // Active Tab Links
    const linksHtml = (activeTab.links || []).map((link, idx) => {
      const favSrc = link.url ? FaviconService.getCachedFavicon(link.url) : null;
      return `
        <div class="center-link-item" data-url="${link.url}" title="${link.name}">
          <span class="center-link-icon">
            ${FaviconService.renderIconHtml(favSrc, link.icon || 'defaultWeb', 'site-favicon-img', link.url)}
          </span>
          <span class="center-link-title">${link.name}</span>
          <div class="center-link-actions">
            <button class="center-link-act-btn act-edit" data-idx="${idx}" title="Edit Website">
              ${Icons.edit}
            </button>
            <button class="center-link-act-btn act-delete" data-idx="${idx}" title="Remove Website">
              ${Icons.close}
            </button>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="widget-wrapper" style="width: 100%;">
        <div class="glass-card website-center-card" id="widget-${widgetData.id}">
          
          <!-- Category Tabs Navigation Bar -->
          <div class="center-card-nav">
            <div class="center-card-tabs">
              ${tabsHtml}
              <!-- Create Custom Category Button -->
              <button class="center-create-tab-btn" id="btn-create-category-${widgetData.id}" title="Create Custom Category">
                + Create Custom
              </button>
            </div>
          </div>

          <!-- Category Links Grid -->
          <div class="center-links-grid">
            ${linksHtml}
            <!-- Add Website to Category Button -->
            <div class="center-add-site-btn" id="btn-add-site-${widgetData.id}" data-cat="${activeTab.name}" title="Add website to ${activeTab.name}">
              <span>Add Website</span>
            </div>
          </div>

        </div>
        <div class="widget-caption">${title}</div>
      </div>
    `;
  }

  static attachEvents(widgetData) {
    const rootEl = document.getElementById(`widget-${widgetData.id}`);
    if (!rootEl) return;

    const s = widgetData.settings || {};
    const tabs = s.tabs || [];
    const activeTabName = s.activeTab || (tabs[0] ? tabs[0].name : 'Website');

    // 1. Switch Active Tab & Right-Click Context Menu (Rename / Delete)
    const tabBtns = rootEl.querySelectorAll('.center-tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const tabName = btn.getAttribute('data-tab');
        await this.updateActiveTab(widgetData.id, tabName);
      });

      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const tabName = btn.getAttribute('data-tab');
        this.showTabContextMenu(widgetData, tabName, e.clientX, e.clientY);
      });
    });

    // 2. Create Custom Category (+ Create Custom Button)
    const createCatBtn = rootEl.querySelector(`#btn-create-category-${widgetData.id}`);
    if (createCatBtn) {
      createCatBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.openCreateCategoryModal(widgetData);
      });
    }

    // 3. Add Website to Active Category
    const addSiteBtn = rootEl.querySelector(`#btn-add-site-${widgetData.id}`);
    if (addSiteBtn) {
      addSiteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.openAddWebsiteModal(widgetData, activeTabName);
      });
    }

    // 6. Link Click Navigation, Edit & Remove
    const linkItems = rootEl.querySelectorAll('.center-link-item');
    linkItems.forEach(item => {
      const url = item.getAttribute('data-url');
      const editBtn = item.querySelector('.act-edit');
      const deleteBtn = item.querySelector('.act-delete');

      // Click on link opens URL
      item.addEventListener('click', async (e) => {
        if (e.target.closest('.center-link-act-btn')) return; // Ignore if clicked on actions
        const config = await storage.loadConfig();
        if (config.layout.openInNewTab) {
          window.open(url, '_blank');
        } else {
          window.location.href = url;
        }
      });

      // Edit website
      if (editBtn) {
        editBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = parseInt(editBtn.getAttribute('data-idx'));
          this.openEditWebsiteModal(widgetData, activeTabName, idx);
        });
      }

      // Remove website
      if (deleteBtn) {
        deleteBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          const idx = parseInt(deleteBtn.getAttribute('data-idx'));
          await this.removeWebsite(widgetData, activeTabName, idx);
        });
      }
    });
  }

  /* UPDATE ACTIVE TAB HELPER */
  static async updateActiveTab(widgetId, tabName) {
    const config = await storage.loadConfig();
    const updatedWidgets = config.widgets.map(w => {
      if (w.id === widgetId) {
        return {
          ...w,
          settings: {
            ...w.settings,
            activeTab: tabName
          }
        };
      }
      return w;
    });
    await storage.updateConfig({ widgets: updatedWidgets });
  }

  /* CONTEXT MENU FOR CATEGORY TABS (RIGHT CLICK) */
  static showTabContextMenu(widgetData, tabName, x, y) {
    const menuEl = document.getElementById('custom-context-menu');
    if (!menuEl) return;

    const s = widgetData.settings || {};
    const tabs = s.tabs || [];
    const canDelete = tabs.length > 1;

    menuEl.innerHTML = `
      <div class="context-menu-item" id="ctx-rename-category">
       <span>Rename Category</span>
      </div>
      <div class="context-menu-divider"></div>
      <div class="context-menu-item" id="ctx-delete-category" style="${canDelete ? 'color: #f87171;' : 'opacity: 0.5; cursor: not-allowed;'}">
        ${Icons.trash} <span>Delete Category</span>
      </div>
    `;

    // Adjust position to stay inside viewport
    const menuWidth = 190;
    const menuHeight = 90;
    const posX = Math.min(x, window.innerWidth - menuWidth - 10);
    const posY = Math.min(y, window.innerHeight - menuHeight - 10);

    menuEl.style.left = `${posX}px`;
    menuEl.style.top = `${posY}px`;
    menuEl.classList.add('active');

    const hideMenu = () => {
      menuEl.classList.remove('active');
    };

    const renameBtn = menuEl.querySelector('#ctx-rename-category');
    if (renameBtn) {
      renameBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        hideMenu();
        this.openRenameCategoryModal(widgetData, tabName);
      });
    }

    const deleteBtn = menuEl.querySelector('#ctx-delete-category');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        hideMenu();
        if (canDelete) {
          await this.deleteCategory(widgetData, tabName);
        } else {
          alert('You must have at least one category.');
        }
      });
    }
  }

  /* MODAL: CREATE CUSTOM CATEGORY */
  static openCreateCategoryModal(widgetData) {
    const overlay = document.getElementById('website-modal-overlay');
    if (!overlay) return;

    overlay.innerHTML = `
      <div class="glass-panel modal-window animate-scale-in" style="width: 440px; padding: 26px; border-radius: 24px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            ${Icons.plus}
            <span style="font-weight: 700; font-size: 17px; color: #fff;">Create Category</span>
          </div>
          <button id="close-cat-modal" class="glass-btn" style="padding: 6px; border-radius: 50%;">
            ${Icons.close}
          </button>
        </div>

        <form id="create-category-form" style="display: flex; flex-direction: column; gap: 18px;">
          <div>
            <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; display: block;">
              Category Name
            </label>
            <input 
              type="text" 
              id="new-category-name" 
              class="glass-input" 
              placeholder="e.g. Development, Productivity" 
              required 
              autofocus
            />
          </div>

          <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 6px;">
            <button type="button" id="cancel-cat-btn" class="glass-btn" style="padding: 9px 20px;">
              Cancel
            </button>
            <button type="submit" class="glass-btn glass-btn-primary" style="padding: 9px 24px;">
              Create
            </button>
          </div>
        </form>
      </div>
    `;

    overlay.classList.add('active');

    const closeModal = () => overlay.classList.remove('active');
    overlay.querySelector('#close-cat-modal')?.addEventListener('click', closeModal);
    overlay.querySelector('#cancel-cat-btn')?.addEventListener('click', closeModal);

    const form = overlay.querySelector('#create-category-form');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('new-category-name');
      const catName = input ? input.value.trim() : '';
      if (!catName) return;

      const config = await storage.loadConfig();
      const widget = config.widgets.find(w => w.id === widgetData.id);
      if (widget) {
        if (!widget.settings) widget.settings = {};
        if (!Array.isArray(widget.settings.tabs)) widget.settings.tabs = [];

        // Check duplicate
        if (!widget.settings.tabs.some(t => t.name.toLowerCase() === catName.toLowerCase())) {
          widget.settings.tabs.push({
            name: catName,
            links: []
          });
        }
        widget.settings.activeTab = catName;
        await storage.saveConfig(config);
      }

      closeModal();
    });
  }

  /* MODAL: RENAME CATEGORY */
  static openRenameCategoryModal(widgetData, currentTabName) {
    const overlay = document.getElementById('website-modal-overlay');
    if (!overlay) return;

    overlay.innerHTML = `
      <div class="glass-panel modal-window animate-scale-in" style="width: 440px; padding: 26px; border-radius: 24px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            ${Icons.edit}
            <span style="font-weight: 700; font-size: 17px; color: #fff;">Rename Category</span>
          </div>
          <button id="close-cat-modal" class="glass-btn" style="padding: 6px; border-radius: 50%;">
            ${Icons.close}
          </button>
        </div>

        <form id="rename-category-form" style="display: flex; flex-direction: column; gap: 18px;">
          <div>
            <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; display: block;">
              Category Name
            </label>
            <input 
              type="text" 
              id="rename-category-name" 
              class="glass-input" 
              value="${currentTabName}" 
              required 
              autofocus
            />
          </div>

          <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 6px;">
            <button type="button" id="cancel-cat-btn" class="glass-btn" style="padding: 9px 20px;">
              Cancel
            </button>
            <button type="submit" class="glass-btn glass-btn-primary" style="padding: 9px 24px;">
              Save
            </button>
          </div>
        </form>
      </div>
    `;

    overlay.classList.add('active');

    const closeModal = () => overlay.classList.remove('active');
    overlay.querySelector('#close-cat-modal')?.addEventListener('click', closeModal);
    overlay.querySelector('#cancel-cat-btn')?.addEventListener('click', closeModal);

    const form = overlay.querySelector('#rename-category-form');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('rename-category-name');
      const newName = input ? input.value.trim() : '';
      if (!newName || newName === currentTabName) {
        closeModal();
        return;
      }

      const config = await storage.loadConfig();
      const widget = config.widgets.find(w => w.id === widgetData.id);
      if (widget && widget.settings && Array.isArray(widget.settings.tabs)) {
        const tab = widget.settings.tabs.find(t => t.name === currentTabName);
        if (tab) {
          tab.name = newName;
          if (widget.settings.activeTab === currentTabName) {
            widget.settings.activeTab = newName;
          }
          await storage.saveConfig(config);
        }
      }

      closeModal();
    });
  }

  /* DELETE CATEGORY */
  static async deleteCategory(widgetData, currentTabName) {
    if (!confirm(`Are you sure you want to delete the category "${currentTabName}"?`)) return;

    const config = await storage.loadConfig();
    const widget = config.widgets.find(w => w.id === widgetData.id);
    if (widget && widget.settings && Array.isArray(widget.settings.tabs)) {
      if (widget.settings.tabs.length <= 1) {
        alert('You must have at least one category.');
        return;
      }

      widget.settings.tabs = widget.settings.tabs.filter(t => t.name !== currentTabName);
      if (widget.settings.activeTab === currentTabName) {
        widget.settings.activeTab = widget.settings.tabs[0] ? widget.settings.tabs[0].name : '';
      }
      await storage.saveConfig(config);
    }
  }

  /* MODAL: ADD WEBSITE TO CATEGORY (WITH AUTOMATIC FAVICON) */
  static openAddWebsiteModal(widgetData, currentTabName) {
    const overlay = document.getElementById('website-modal-overlay');
    if (!overlay) return;

    overlay.innerHTML = `
      <div class="glass-panel modal-window animate-scale-in" style="width: 460px; padding: 26px; border-radius: 24px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            ${Icons.plus}
            <span style="font-weight: 700; font-size: 17px; color: #fff;">Add Website to ${currentTabName}</span>
          </div>
          <button id="close-add-site-modal" class="glass-btn" style="padding: 6px; border-radius: 50%;">
            ${Icons.close}
          </button>
        </div>

        <form id="add-site-category-form" style="display: flex; flex-direction: column; gap: 16px;">
          <div>
            <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; display: block;">
              Website Name
            </label>
            <input 
              type="text" 
              id="cat-site-name" 
              class="glass-input" 
              placeholder="e.g. GitHub, Perplexity" 
              required 
              autofocus
            />
          </div>

          <div>
            <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; display: block;">
              Website URL
            </label>
            <input 
              type="url" 
              id="cat-site-url" 
              class="glass-input" 
              placeholder="https://example.com" 
              required 
            />
          </div>

          <!-- Favicon Automatic Resolution Preview -->
          <div style="display: flex; align-items: center; gap: 12px; padding: 10px 14px; background: rgba(0,240,255,0.06); border: 1px solid rgba(0,240,255,0.2); border-radius: 12px;">
            <div id="cat-favicon-preview-box" style="width: 28px; height: 28px; border-radius: 6px; background: rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
              ${getIconSvg('defaultWeb')}
            </div>
            <div style="font-size: 12px; color: var(--text-secondary);" id="cat-favicon-status">
              Favicon will automatically be detected from URL
            </div>
          </div>

          <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 6px;">
            <button type="button" id="cancel-add-site-btn" class="glass-btn" style="padding: 9px 20px;">
              Cancel
            </button>
            <button type="submit" class="glass-btn glass-btn-primary" style="padding: 9px 24px;">
              Add Website
            </button>
          </div>
        </form>
      </div>
    `;

    overlay.classList.add('active');

    const closeModal = () => overlay.classList.remove('active');
    overlay.querySelector('#close-add-site-modal')?.addEventListener('click', closeModal);
    overlay.querySelector('#cancel-add-site-btn')?.addEventListener('click', closeModal);

    const urlInput = overlay.querySelector('#cat-site-url');
    const nameInput = overlay.querySelector('#cat-site-name');
    const previewBox = overlay.querySelector('#cat-favicon-preview-box');
    const statusBox = overlay.querySelector('#cat-favicon-status');

    let resolvedFavicon = null;
    let debounceTimer = null;

    // Auto-resolve favicon as user types URL
    urlInput?.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(async () => {
        const url = urlInput.value.trim();
        if (url && url.length > 2) {
          const detectedIcon = detectIconKeyFromUrl(url);
          statusBox.textContent = 'Resolving favicon...';
          const favicon = await FaviconService.getFavicon(url, null, true);
          resolvedFavicon = favicon;
          if (favicon) {
            previewBox.innerHTML = `<img src="${favicon}" style="width: 20px; height: 20px; border-radius: 4px; object-fit: contain;" onerror="this.style.display='none';" />`;
            statusBox.textContent = 'Favicon detected successfully';
          } else {
            previewBox.innerHTML = getIconSvg(detectedIcon);
            statusBox.textContent = detectedIcon !== 'defaultWeb' ? `Matched ${detectedIcon} icon` : 'Using clean fallback icon';
          }
        }
      }, 300);
    });

    const form = overlay.querySelector('#add-site-category-form');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = nameInput.value.trim();
      let url = urlInput.value.trim();
      if (!name || !url) return;

      const normalizedKey = FaviconService.getCacheKey(url);
      if (normalizedKey && !url.startsWith('http://') && !url.startsWith('https://')) {
        url = normalizedKey;
      } else if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = `https://${url}`;
      }

      const detectedIcon = detectIconKeyFromUrl(url);

      if (!resolvedFavicon) {
        resolvedFavicon = await FaviconService.getFavicon(url, null, true);
      }

      const config = await storage.loadConfig();
      const widget = config.widgets.find(w => w.id === widgetData.id);
      if (widget && widget.settings && Array.isArray(widget.settings.tabs)) {
        const tab = widget.settings.tabs.find(t => t.name === currentTabName);
        if (tab) {
          if (!Array.isArray(tab.links)) tab.links = [];
          tab.links.push({
            name: name,
            url: url,
            icon: detectedIcon || 'defaultWeb'
          });
          await storage.saveConfig(config);
        }
      }

      closeModal();
    });
  }

  /* MODAL: EDIT WEBSITE IN CATEGORY */
  static openEditWebsiteModal(widgetData, currentTabName, linkIndex) {
    const s = widgetData.settings || {};
    const tabs = s.tabs || [];
    const activeTab = tabs.find(t => t.name === currentTabName);
    if (!activeTab || !activeTab.links || !activeTab.links[linkIndex]) return;

    const link = activeTab.links[linkIndex];
    const overlay = document.getElementById('website-modal-overlay');
    if (!overlay) return;

    let resolvedFavicon = link.url ? FaviconService.getCachedFavicon(link.url) : null;

    overlay.innerHTML = `
      <div class="glass-panel modal-window animate-scale-in" style="width: 460px; padding: 26px; border-radius: 24px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            ${Icons.edit}
            <span style="font-weight: 700; font-size: 17px; color: #fff;">Edit Website</span>
          </div>
          <button id="close-edit-site-modal" class="glass-btn" style="padding: 6px; border-radius: 50%;">
            ${Icons.close}
          </button>
        </div>

        <form id="edit-site-category-form" style="display: flex; flex-direction: column; gap: 16px;">
          <div>
            <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; display: block;">
              Website Name
            </label>
            <input 
              type="text" 
              id="edit-cat-site-name" 
              class="glass-input" 
              value="${link.name}" 
              required 
              autofocus
            />
          </div>

          <div>
            <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; display: block;">
              Website URL
            </label>
            <input 
              type="url" 
              id="edit-cat-site-url" 
              class="glass-input" 
              value="${link.url}" 
              required 
            />
          </div>

          <!-- Favicon Live Detection Preview -->
          <div style="display: flex; align-items: center; gap: 12px; padding: 10px 14px; background: rgba(0,240,255,0.06); border: 1px solid rgba(0,240,255,0.2); border-radius: 12px;">
            <div id="edit-cat-favicon-preview-box" style="width: 28px; height: 28px; border-radius: 6px; background: rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
              ${FaviconService.renderIconHtml(resolvedFavicon, link.icon || 'defaultWeb', 'site-favicon-img', link.url)}
            </div>
            <div style="font-size: 12px; color: var(--text-secondary);" id="edit-cat-favicon-status">
              Favicon automatically reloaded when URL changes
            </div>
          </div>

          <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 6px;">
            <button type="button" id="cancel-edit-site-btn" class="glass-btn" style="padding: 9px 20px;">
              Cancel
            </button>
            <button type="submit" class="glass-btn glass-btn-primary" style="padding: 9px 24px;">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    `;

    overlay.classList.add('active');

    const closeModal = () => overlay.classList.remove('active');
    overlay.querySelector('#close-edit-site-modal')?.addEventListener('click', closeModal);
    overlay.querySelector('#cancel-edit-site-btn')?.addEventListener('click', closeModal);

    const urlInput = overlay.querySelector('#edit-cat-site-url');
    const nameInput = overlay.querySelector('#edit-cat-site-name');
    const previewBox = overlay.querySelector('#edit-cat-favicon-preview-box');
    const statusBox = overlay.querySelector('#edit-cat-favicon-status');

    let debounceTimer = null;

    urlInput?.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(async () => {
        const url = urlInput.value.trim();
        if (url && url.length > 2) {
          const detectedIcon = detectIconKeyFromUrl(url);
          statusBox.textContent = 'Updating favicon...';
          const favicon = await FaviconService.getFavicon(url, null, true);
          resolvedFavicon = favicon;
          if (favicon) {
            previewBox.innerHTML = `<img src="${favicon}" style="width: 20px; height: 20px; border-radius: 4px; object-fit: contain;" onerror="this.style.display='none';" />`;
            statusBox.textContent = 'Favicon updated';
          } else {
            previewBox.innerHTML = getIconSvg(detectedIcon);
            statusBox.textContent = detectedIcon !== 'defaultWeb' ? `Matched ${detectedIcon} icon` : 'Using clean fallback icon';
          }
        }
      }, 300);
    });

    const form = overlay.querySelector('#edit-site-category-form');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newName = nameInput.value.trim();
      let newUrl = urlInput.value.trim();
      if (!newName || !newUrl) return;

      const normalizedKey = FaviconService.getCacheKey(newUrl);
      if (normalizedKey && !newUrl.startsWith('http://') && !newUrl.startsWith('https://')) {
        newUrl = normalizedKey;
      } else if (!newUrl.startsWith('http://') && !newUrl.startsWith('https://')) {
        newUrl = 'https://' + newUrl;
      }

      const detectedIcon = detectIconKeyFromUrl(newUrl);

      // If URL changed, re-resolve favicon
      if (newUrl !== link.url && !resolvedFavicon) {
        resolvedFavicon = await FaviconService.getFavicon(newUrl, null, true);
      }

      const config = await storage.loadConfig();
      const widget = config.widgets.find(w => w.id === widgetData.id);
      if (widget && widget.settings && Array.isArray(widget.settings.tabs)) {
        const tab = widget.settings.tabs.find(t => t.name === currentTabName);
        if (tab && Array.isArray(tab.links) && tab.links[linkIndex]) {
          tab.links[linkIndex] = {
            ...tab.links[linkIndex],
            name: newName,
            url: newUrl,
            icon: detectedIcon !== 'defaultWeb' ? detectedIcon : (tab.links[linkIndex].icon || 'defaultWeb')
          };
          delete tab.links[linkIndex].favicon;
          await storage.saveConfig(config);
        }
      }

      closeModal();
    });
  }

  /* REMOVE WEBSITE FROM CATEGORY */
  static async removeWebsite(widgetData, currentTabName, linkIndex) {
    const config = await storage.loadConfig();
    const widget = config.widgets.find(w => w.id === widgetData.id);
    if (widget && widget.settings && Array.isArray(widget.settings.tabs)) {
      const tab = widget.settings.tabs.find(t => t.name === currentTabName);
      if (tab && Array.isArray(tab.links) && tab.links[linkIndex] !== undefined) {
        tab.links.splice(linkIndex, 1);
        await storage.saveConfig(config);
      }
    }
  }
}
