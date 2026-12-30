// Main iHomepage Drawer & Settings Controller
import { Icons, getIconSvg } from '../utils/icons.js';
import { storage } from '../storage/storage.js';
import { AppModals } from '../apps/appModals.js';

export class MenuDrawer {
  constructor() {
    this.overlay = null;
    this.currentView = 'main'; // 'main' | 'apps' | 'widgets' | 'navigation' | 'wallpapers' | 'settings'
  }

  init() {
    this.overlay = document.getElementById('menu-drawer-overlay');
  }

  toggle() {
    if (!this.overlay) this.init();
    if (this.overlay.classList.contains('active')) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    if (!this.overlay) this.init();
    this.currentView = 'main';
    this.render();
    this.overlay.classList.add('active');
  }

  close() {
    if (!this.overlay) return;
    this.overlay.classList.remove('active');
  }

  openSubpanel(viewName) {
    this.open();
    this.currentView = viewName;
    this.render();
  }

  async render() {
    if (!this.overlay) return;

    const config = await storage.loadConfig();

    let contentHtml = '';

    switch (this.currentView) {
      case 'apps':
        contentHtml = this.renderAppsPanel(config);
        break;
      case 'widgets':
        contentHtml = this.renderWidgetsPanel(config);
        break;
      case 'navigation':
        contentHtml = this.renderNavigationPanel(config);
        break;
      case 'wallpapers':
        contentHtml = this.renderWallpapersPanel(config);
        break;
      case 'settings':
        contentHtml = this.renderSettingsPanel(config);
        break;
      default:
        contentHtml = this.renderMainGrid();
    }

    this.overlay.innerHTML = `
      <div class="glass-panel drawer-content animate-drawer-in">
        ${contentHtml}
      </div>
    `;

    this.attachEvents(config);
  }

  /* MAIN 3-COLUMN GRID MENU (Screenshots 3 & 4) */
  renderMainGrid() {
    return `
      <div class="drawer-header">
        <div class="drawer-title">
          ${Icons.ihomepage}
          <span>iHomepage <small style="font-size: 11px; opacity: 0.7;">v4.2.0</small></span>
        </div>
        <button id="close-drawer-btn" class="glass-btn" style="padding: 6px; border-radius: 50%;">
          ${Icons.close}
        </button>
      </div>

      <div class="drawer-options-grid">
        <div class="drawer-option-tile" data-nav="apps">
          ${Icons.apps}
          <span>Apps</span>
        </div>
        <div class="drawer-option-tile" data-nav="wallpapers">
          ${Icons.wallpapers}
          <span>Wallpapers</span>
        </div>
        <div class="drawer-option-tile" data-nav="widgets">
          ${Icons.widgets}
          <span>Widgets</span>
        </div>
        <div class="drawer-option-tile" data-nav="navigation">
          ${Icons.navigation}
          <span>Website Navigation</span>
        </div>
        <div class="drawer-option-tile" data-nav="settings">
          ${Icons.settings}
          <span>Settings</span>
        </div>
      </div>

      <div style="margin-top: auto; padding-top: 20px; border-top: 1px solid var(--glass-border); text-align: center; font-size: 12px; color: var(--text-muted);">
        Cyberpunk iOS Glass Edition • Local Storage
      </div>
    `;
  }

  /* APPS SUBPANEL (Screenshots 4 & 9) */
  renderAppsPanel(config) {
    const appsListHtml = config.apps.map(app => {
      // Check if added to desktop grid
      const isAdded = config.websites.some(w => w.url === `app:${app.id.replace('app-', '')}`);

      return `
        <div class="glass-card" style="padding: 12px 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px;">
          <div style="display: flex; align-items: center; gap: 12px; overflow: hidden; cursor: pointer;" class="launch-app-btn" data-key="${app.id.replace('app-', '')}">
            <div style="width: 40px; height: 40px; border-radius: 12px; background: rgba(0,240,255,0.15); border: 1px solid rgba(0,240,255,0.3); display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--accent-primary);">
              ${getIconSvg(app.icon)}
            </div>
            <div style="overflow: hidden;">
              <div style="font-weight: 600; font-size: 14px; color: #fff;">${app.name}</div>
              <div style="font-size: 11px; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 170px;">${app.description}</div>
            </div>
          </div>
          <button class="glass-btn ${isAdded ? '' : 'glass-btn-primary'} toggle-app-desktop-btn" data-app-id="${app.id}" style="padding: 6px 14px; font-size: 12px; border-radius: 10px;">
            ${isAdded ? 'Added' : 'Add'}
          </button>
        </div>
      `;
    }).join('');

    return `
      <div class="drawer-header">
        <div class="drawer-title" style="cursor: pointer;" id="back-to-main-btn">
          ${Icons.back}
          <span>Apps</span>
        </div>
        <button id="close-drawer-btn" class="glass-btn" style="padding: 6px; border-radius: 50%;">${Icons.close}</button>
      </div>
      <div style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding-right: 4px;">
        ${appsListHtml}
      </div>
    `;
  }

  /* WIDGETS SUBPANEL (Screenshot 6) */
  renderWidgetsPanel(config) {
    const availableWidgets = [
      { type: 'weather', name: 'Weather', desc: 'Real-time weather and temperature' },
      { type: 'calendar', name: 'Calendar', desc: 'Month calendar with date highlighting' },
      { type: 'websiteCenter', name: 'Website Center', desc: 'Categorized tabs with quick site links' },
      { type: 'clock', name: 'Digital Neon Clock', desc: 'Glowing digital cyberpunk clock' }
    ];

    const widgetsListHtml = availableWidgets.map(wDef => {
      const widgetInstance = config.widgets.find(w => w.type === wDef.type);
      const isEnabled = widgetInstance ? widgetInstance.enabled : false;

      return `
        <div class="glass-card" style="padding: 14px; display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-weight: 600; font-size: 14px; color: #fff;">${wDef.name}</div>
            <div style="font-size: 11px; color: var(--text-muted);">${wDef.desc}</div>
          </div>
          <button class="glass-btn ${isEnabled ? '' : 'glass-btn-primary'} toggle-widget-btn" data-type="${wDef.type}" style="padding: 6px 14px; font-size: 12px; border-radius: 10px;">
            ${isEnabled ? 'Enabled' : 'Enable'}
          </button>
        </div>
      `;
    }).join('');

    return `
      <div class="drawer-header">
        <div class="drawer-title" style="cursor: pointer;" id="back-to-main-btn">
          ${Icons.back}
          <span>Widgets</span>
        </div>
        <button id="close-drawer-btn" class="glass-btn" style="padding: 6px; border-radius: 50%;">${Icons.close}</button>
      </div>
      <div style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 10px;">
        ${widgetsListHtml}
      </div>
    `;
  }

  /* WEBSITE NAVIGATION SUBPANEL (Screenshot 7) */
  renderNavigationPanel(config) {
    return `
      <div class="drawer-header">
        <div class="drawer-title" style="cursor: pointer;" id="back-to-main-btn">
          ${Icons.back}
          <span>Website Navigation</span>
        </div>
        <button id="close-drawer-btn" class="glass-btn" style="padding: 6px; border-radius: 50%;">${Icons.close}</button>
      </div>
      <div style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 12px;">
        <div class="glass-card" style="padding: 14px;">
          <div style="font-weight: 600; font-size: 14px; margin-bottom: 6px;">Website Collections</div>
          <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 12px;">
            All website shortcuts and widgets on your homepage are completely customizable. You can add new websites, change their URLs, edit names, customize icons, and drag them together to create folders.
          </div>
          <button id="nav-add-website-btn" class="glass-btn glass-btn-primary" style="width: 100%;">
            ${Icons.plus} Add Custom Website
          </button>
        </div>
      </div>
    `;
  }

  /* WALLPAPERS SUBPANEL (Screenshot 5) */
  renderWallpapersPanel(config) {
    const wallKeys = [
      { id: 'cyber-aurora', name: 'Cyber Aurora' },
      { id: 'tokyo-neon', name: 'Tokyo Neon' },
      { id: 'matrix-code', name: 'Matrix Grid' },
      { id: 'synth-sunset', name: 'Synthwave Sunset' },
      { id: 'deep-abyss', name: 'Deep Abyss' }
    ];

    const wallCardsHtml = wallKeys.map(w => `
      <div 
        class="glass-card wallpaper-pick-card ${config.appearance.wallpaper === w.id ? 'neon-border-glow' : ''}" 
        data-wall="${w.id}" 
        style="height: 72px; border-radius: 14px; cursor: pointer; display: flex; align-items: flex-end; padding: 8px; position: relative; overflow: hidden;"
      >
        <div class="bg-${w.id}" style="position: absolute; inset: 0; z-index: 1;"></div>
        <span style="position: relative; z-index: 2; font-size: 12px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.8);">${w.name}</span>
      </div>
    `).join('');

    return `
      <div class="drawer-header">
        <div class="drawer-title" style="cursor: pointer;" id="back-to-main-btn">
          ${Icons.back}
          <span>Wallpapers</span>
        </div>
        <button id="close-drawer-btn" class="glass-btn" style="padding: 6px; border-radius: 50%;">${Icons.close}</button>
      </div>
      <div style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 16px;">
        <div>
          <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px; display: block;">Preset Cyberpunk Wallpapers</label>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            ${wallCardsHtml}
          </div>
        </div>

        <div>
          <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; display: block;">Custom Wallpaper</label>
          <div style="display: flex; gap: 8px; margin-bottom: 8px;">
            <input type="url" id="custom-wall-url" class="glass-input" placeholder="Paste image URL (https://...)" value="${config.appearance.customWallpaperUrl || ''}" />
            <button id="apply-custom-wall-btn" class="glass-btn glass-btn-primary" style="white-space: nowrap; padding: 8px 16px;">Apply</button>
          </div>
          <div>
            <label for="upload-wall-file" class="glass-btn" style="display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%; cursor: pointer; font-size: 12px; padding: 9px 14px; box-sizing: border-box;">
              📁 Upload Local Wallpaper File (JPG, PNG, WebP)
            </label>
            <input type="file" id="upload-wall-file" accept="image/*" style="display: none;" />
          </div>
        </div>

        <div style="border-top: 1px solid var(--glass-border); padding-top: 14px;">
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px;">
            <span>Brightness</span>
            <span id="brightness-val">${config.appearance.wallpaperBrightness || 100}%</span>
          </div>
          <input type="range" id="slider-brightness" min="20" max="150" value="${config.appearance.wallpaperBrightness || 100}" style="width: 100%; accent-color: var(--accent-primary);" />
        </div>
      </div>
    `;
  }

  /* SETTINGS SUBPANEL (Screenshot 8) */
  renderSettingsPanel(config) {
    return `
      <div class="drawer-header">
        <div class="drawer-title" style="cursor: pointer;" id="back-to-main-btn">
          ${Icons.back}
          <span>Settings</span>
        </div>
        <button id="close-drawer-btn" class="glass-btn" style="padding: 6px; border-radius: 50%;">${Icons.close}</button>
      </div>
      <div style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 18px; padding-right: 4px;">
        
        <!-- Theme Accent Selection -->
        <div>
          <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px; display: block;">Cyberpunk Theme Accent</label>
          <div class="segmented-control">
            <div class="segmented-item ${config.appearance.theme === 'cyber-neon' ? 'active' : ''}" data-theme="cyber-neon">Neon Cyan</div>
            <div class="segmented-item ${config.appearance.theme === 'tokyo-midnight' ? 'active' : ''}" data-theme="tokyo-midnight">Tokyo Pink</div>
            <div class="segmented-item ${config.appearance.theme === 'matrix-grid' ? 'active' : ''}" data-theme="matrix-grid">Matrix</div>
            <div class="segmented-item ${config.appearance.theme === 'synthwave-sunset' ? 'active' : ''}" data-theme="synthwave-sunset">Sunset</div>
          </div>
        </div>

        <!-- Search Engine Selection -->
        <div>
          <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; display: block;">Default Search Engine</label>
          <select id="settings-engine-select" class="glass-input">
            <option value="google" ${config.layout.searchEngine === 'google' ? 'selected' : ''}>Google</option>
            <option value="brave" ${config.layout.searchEngine === 'brave' ? 'selected' : ''}>Brave Search</option>
            <option value="duckduckgo" ${config.layout.searchEngine === 'duckduckgo' ? 'selected' : ''}>DuckDuckGo</option>
            <option value="bing" ${config.layout.searchEngine === 'bing' ? 'selected' : ''}>Bing</option>
          </select>
        </div>

        <!-- Toggles Section (Screenshot 8) -->
        <div class="glass-card" style="padding: 14px; display: flex; flex-direction: column; gap: 14px;">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div>
              <div style="font-size: 13px; font-weight: 500;">Show Search in Main Screen</div>
              <div style="font-size: 11px; color: var(--text-muted);">Center search bar toggle</div>
            </div>
            <label class="ios-switch">
              <input type="checkbox" id="toggle-search" ${config.layout.showSearch ? 'checked' : ''} />
              <span class="ios-slider"></span>
            </label>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div>
              <div style="font-size: 13px; font-weight: 500;">Open website in new tab</div>
              <div style="font-size: 11px; color: var(--text-muted);">External links behavior</div>
            </div>
            <label class="ios-switch">
              <input type="checkbox" id="toggle-newtab" ${config.layout.openInNewTab ? 'checked' : ''} />
              <span class="ios-slider"></span>
            </label>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div>
              <div style="font-size: 13px; font-weight: 500;">24-hour clock</div>
              <div style="font-size: 11px; color: var(--text-muted);">Time display format</div>
            </div>
            <label class="ios-switch">
              <input type="checkbox" id="toggle-24h" ${config.layout.clockFormat === '24h' ? 'checked' : ''} />
              <span class="ios-slider"></span>
            </label>
          </div>
        </div>

        <!-- Backup & Configuration Export / Import (REQUIREMENTS #10, #11, #12) -->
        <div class="glass-card" style="padding: 14px;">
          <div style="font-weight: 600; font-size: 14px; margin-bottom: 4px;">Configuration Backup</div>
          <div style="font-size: 11px; color: var(--text-secondary); margin-bottom: 12px;">
            Export complete homepage layout, websites, folders, apps, and widgets as JSON to restore anytime.
          </div>
          <div style="display: flex; gap: 8px;">
            <button id="export-config-btn" class="glass-btn glass-btn-primary" style="flex: 1; font-size: 13px;">
              ${Icons.download} Export
            </button>
            <button id="import-config-btn" class="glass-btn" style="flex: 1; font-size: 13px;">
              ${Icons.upload} Import
            </button>
            <input type="file" id="import-file-input" accept=".json" style="display: none;" />
          </div>
        </div>

        <!-- Reset Defaults -->
        <button id="reset-defaults-btn" class="glass-btn glass-btn-danger" style="width: 100%;">
          ${Icons.refresh} Reset to Defaults
        </button>

      </div>
    `;
  }

  attachEvents(config) {
    // Close Drawer
    document.getElementById('close-drawer-btn')?.addEventListener('click', () => this.close());
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    // Back to Main Grid
    document.getElementById('back-to-main-btn')?.addEventListener('click', () => {
      this.currentView = 'main';
      this.render();
    });

    // Main Grid Navigation Tiles
    this.overlay.querySelectorAll('.drawer-option-tile').forEach(tile => {
      tile.addEventListener('click', () => {
        const navTarget = tile.getAttribute('data-nav');
        if (navTarget) {
          this.currentView = navTarget;
          this.render();
        }
      });
    });

    // Subpanel: Apps
    if (this.currentView === 'apps') {
      // Launch app directly
      this.overlay.querySelectorAll('.launch-app-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const appKey = btn.getAttribute('data-key');
          this.close();
          AppModals.open(appKey);
        });
      });

      // Toggle app desktop shortcut
      this.overlay.querySelectorAll('.toggle-app-desktop-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const appId = btn.getAttribute('data-app-id');
          const app = config.apps.find(a => a.id === appId);
          if (!app) return;

          const shortcutUrl = `app:${appId.replace('app-', '')}`;
          const existingIdx = config.websites.findIndex(w => w.url === shortcutUrl);

          if (existingIdx !== -1) {
            config.websites.splice(existingIdx, 1);
          } else {
            config.websites.push({
              id: `desktop-app-${Date.now()}`,
              name: app.name,
              url: shortcutUrl,
              icon: app.icon,
              folderId: null,
              page: 0,
              order: config.websites.length + 1
            });
          }

          await storage.saveConfig(config);
          this.render();
        });
      });
    }

    // Subpanel: Widgets
    if (this.currentView === 'widgets') {
      this.overlay.querySelectorAll('.toggle-widget-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const wType = btn.getAttribute('data-type');
          let widget = config.widgets.find(w => w.type === wType);
          if (widget) {
            widget.enabled = !widget.enabled;
          } else {
            config.widgets.push({
              id: `widget-${wType}-${Date.now()}`,
              type: wType,
              page: 0,
              order: config.widgets.length + 1,
              enabled: true,
              size: 'medium',
              settings: {}
            });
          }
          await storage.saveConfig(config);
          this.render();
        });
      });
    }

    // Subpanel: Website Navigation
    if (this.currentView === 'navigation') {
      document.getElementById('nav-add-website-btn')?.addEventListener('click', () => {
        this.close();
        import('./websiteModal.js').then(m => m.websiteModal.open());
      });
    }

    // Subpanel: Wallpapers
    if (this.currentView === 'wallpapers') {
      this.overlay.querySelectorAll('.wallpaper-pick-card').forEach(card => {
        card.addEventListener('click', async () => {
          const wallId = card.getAttribute('data-wall');
          await storage.updateConfig({ appearance: { wallpaper: wallId, customWallpaperUrl: '' } });
          this.render();
        });
      });

      const applyBtn = document.getElementById('apply-custom-wall-btn');
      const urlInput = document.getElementById('custom-wall-url');
      const fileInput = document.getElementById('upload-wall-file');

      const applyUrl = async () => {
        const url = urlInput?.value.trim();
        if (url) {
          await storage.updateConfig({ appearance: { wallpaper: 'custom', customWallpaperUrl: url } });
          if (applyBtn) {
            const originalText = applyBtn.textContent;
            applyBtn.textContent = 'Applied ✓';
            applyBtn.style.color = '#10b981';
            setTimeout(() => {
              applyBtn.textContent = originalText;
              applyBtn.style.color = '';
            }, 1800);
          }
        }
      };

      applyBtn?.addEventListener('click', applyUrl);
      urlInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          applyUrl();
        }
      });

      fileInput?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async (ev) => {
          const dataUrl = ev.target?.result;
          if (dataUrl) {
            if (urlInput) urlInput.value = dataUrl;
            await storage.updateConfig({ appearance: { wallpaper: 'custom', customWallpaperUrl: dataUrl } });
            if (applyBtn) {
              applyBtn.textContent = 'Applied ✓';
              applyBtn.style.color = '#10b981';
              setTimeout(() => {
                applyBtn.textContent = 'Apply';
                applyBtn.style.color = '';
              }, 1800);
            }
          }
        };
        reader.readAsDataURL(file);
      });

      const brightSlider = document.getElementById('slider-brightness');
      brightSlider?.addEventListener('input', async (e) => {
        const val = e.target.value;
        document.getElementById('brightness-val').textContent = `${val}%`;
        await storage.updateConfig({ appearance: { wallpaperBrightness: parseInt(val) } });
      });
    }

    // Subpanel: Settings
    if (this.currentView === 'settings') {
      // Theme selector
      this.overlay.querySelectorAll('.segmented-item').forEach(item => {
        item.addEventListener('click', async () => {
          const theme = item.getAttribute('data-theme');
          await storage.updateConfig({ appearance: { theme } });
          this.render();
        });
      });

      // Search engine selector
      document.getElementById('settings-engine-select')?.addEventListener('change', async (e) => {
        await storage.updateConfig({ layout: { searchEngine: e.target.value } });
      });

      // Toggles
      document.getElementById('toggle-search')?.addEventListener('change', async (e) => {
        await storage.updateConfig({ layout: { showSearch: e.target.checked } });
      });

      document.getElementById('toggle-newtab')?.addEventListener('change', async (e) => {
        await storage.updateConfig({ layout: { openInNewTab: e.target.checked } });
      });

      document.getElementById('toggle-24h')?.addEventListener('change', async (e) => {
        await storage.updateConfig({ layout: { clockFormat: e.target.checked ? '24h' : '12h' } });
      });

      // EXPORT CONFIGURATION (Requirement #11)
      document.getElementById('export-config-btn')?.addEventListener('click', () => {
        storage.exportConfig();
      });

      // IMPORT CONFIGURATION (Requirement #12)
      const importBtn = document.getElementById('import-config-btn');
      const importFileInput = document.getElementById('import-file-input');

      importBtn?.addEventListener('click', () => {
        importFileInput?.click();
      });

      importFileInput?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
          const jsonString = event.target.result;
          const res = await storage.importConfig(jsonString);
          if (res.success) {
            alert('Configuration restored successfully!');
            this.close();
          } else {
            alert(`Failed to import configuration: ${res.error}`);
          }
        };
        reader.readAsText(file);
      });

      // Reset Defaults
      document.getElementById('reset-defaults-btn')?.addEventListener('click', async () => {
        if (confirm('Are you sure you want to reset all settings, websites, and widgets to defaults?')) {
          await storage.resetConfig();
          this.render();
        }
      });
    }
  }
}

export const menuDrawer = new MenuDrawer();
