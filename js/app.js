// Main Application Entry Point
import { storage } from './storage/storage.js';
import { header } from './components/header.js';
import { search } from './components/search.js';
import { grid } from './components/grid.js';
import { contextMenu } from './components/contextmenu.js';
import { menuDrawer } from './modals/menuDrawer.js';
import { FolderComponent } from './components/folder.js';
import { AppModals } from './apps/appModals.js';

import { FaviconService } from './utils/favicon.js';

class App {
  async init() {
    console.log('Cyberpunk iHomepage initializing...');

    // Load configuration
    const config = await storage.loadConfig();

    // Preload persistent favicons from CacheStorage into Level 1 memory cache
    await FaviconService.preload(config);

    // Apply Theme & Wallpaper
    this.applyAppearance(config.appearance);

    // Render Components
    header.render();
    search.render();
    grid.render();
    contextMenu.init();
    menuDrawer.init();

    // Subscribe to real-time storage changes
    storage.subscribe(async (newConfig) => {
      await FaviconService.preload(newConfig);
      this.applyAppearance(newConfig.appearance);
      search.render();
      if (!grid.isSliding) {
        grid.render();
      }
    });

    // Global Keybindings (Esc closes any open modal or drawer)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(overlay => {
          overlay.classList.remove('active');
        });
        contextMenu.hide();
      }
    });

    // Check query params for instant modal opening
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('openDrawer')) {
      const sub = urlParams.get('openDrawer');
      if (sub === 'true' || sub === '1') {
        menuDrawer.open();
      } else {
        menuDrawer.openSubpanel(sub);
      }
    } else if (urlParams.get('openFolder')) {
      await FolderComponent.openModal(urlParams.get('openFolder'));
    } else if (urlParams.get('openApp')) {
      AppModals.open(urlParams.get('openApp'));
    } else if (urlParams.get('openCtx')) {
      contextMenu.renderMenu(400, 300);
    }

    console.log('Cyberpunk iHomepage ready.');
    window.ihomepageReady = true;
    window.dispatchEvent(new CustomEvent('ihomepage:ready'));
  }

  applyAppearance(appearance) {
    if (!appearance) return;

    // Apply Theme
    document.body.setAttribute('data-theme', appearance.theme || 'cyber-neon');

    // Apply Wallpaper
    const bgEl = document.getElementById('wallpaper-background');
    if (bgEl) {
      // Remove previous bg- classes
      bgEl.className = '';

      if (appearance.wallpaper === 'custom' && appearance.customWallpaperUrl) {
        bgEl.style.backgroundAttachment = 'scroll';
        bgEl.style.backgroundImage = `url("${appearance.customWallpaperUrl}")`;
      } else {
        bgEl.style.backgroundAttachment = '';
        bgEl.style.backgroundImage = '';
        bgEl.classList.add(`bg-${appearance.wallpaper || 'cyber-aurora'}`);
      }

      // Keep background image 100% sharp with NO blur
      const brightness = appearance.wallpaperBrightness ?? 100;
      const contrast = appearance.wallpaperContrast ?? 100;
      if (brightness !== 100 || contrast !== 100) {
        bgEl.style.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
      } else {
        bgEl.style.filter = 'none';
      }
    }
  }
}

export const app = new App();
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => app.init());
} else {
  app.init();
}

