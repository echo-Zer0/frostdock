// Search Bar Component
import { Icons } from '../utils/icons.js';
import { storage } from '../storage/storage.js';

export class SearchComponent {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.engines = {
      google: { name: 'Google', url: 'https://www.google.com/search?q=', icon: Icons.google },
      brave: { name: 'Brave', url: 'https://search.brave.com/search?q=', icon: Icons.brave },
      duckduckgo: { name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=', icon: Icons.defaultWeb },
      bing: { name: 'Bing', url: 'https://www.bing.com/search?q=', icon: Icons.defaultWeb }
    };
  }

  async render() {
    if (!this.container) return;

    const config = await storage.loadConfig();
    const currentEngineKey = config.layout.searchEngine || 'google';
    const currentEngine = this.engines[currentEngineKey] || this.engines.google;

    if (!config.layout.showSearch) {
      this.container.innerHTML = '';
      return;
    }

    this.container.innerHTML = `
      <div class="search-container">
        <div class="search-pill">
          <button id="search-engine-btn" class="search-engine-badge" title="Search Engine: ${currentEngine.name}">
            ${currentEngine.icon}
          </button>
          <input 
            type="text" 
            id="main-search-input" 
            class="search-input" 
            placeholder="Search ${currentEngine.name} or type URL..." 
            autocomplete="off"
          />
          <button id="search-clear-btn" class="search-clear-btn" title="Clear">
            ${Icons.close}
          </button>
        </div>
      </div>
    `;

    this.attachEvents();
  }

  attachEvents() {
    const input = document.getElementById('main-search-input');
    const clearBtn = document.getElementById('search-clear-btn');
    const engineBtn = document.getElementById('search-engine-btn');

    if (input && clearBtn) {
      input.addEventListener('input', () => {
        if (input.value.length > 0) {
          clearBtn.classList.add('visible');
        } else {
          clearBtn.classList.remove('visible');
        }
      });

      clearBtn.addEventListener('click', () => {
        input.value = '';
        clearBtn.classList.remove('visible');
        input.focus();
      });

      input.addEventListener('keydown', async (e) => {
        if (e.key === 'Enter') {
          const query = input.value.trim();
          if (!query) return;

          const config = await storage.loadConfig();
          const engineKey = config.layout.searchEngine || 'google';
          const engine = this.engines[engineKey] || this.engines.google;

          // Check if valid URL or domain
          let targetUrl = '';
          const isUrl = /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/.*)?$/.test(query);

          if (isUrl) {
            targetUrl = query.startsWith('http') ? query : `https://${query}`;
          } else {
            targetUrl = `${engine.url}${encodeURIComponent(query)}`;
          }

          if (config.layout.openInNewTab) {
            window.open(targetUrl, '_blank');
          } else {
            window.location.href = targetUrl;
          }
        }
      });
    }

    if (engineBtn) {
      engineBtn.addEventListener('click', async () => {
        const config = await storage.loadConfig();
        const keys = Object.keys(this.engines);
        const currentIndex = keys.indexOf(config.layout.searchEngine || 'google');
        const nextIndex = (currentIndex + 1) % keys.length;
        const nextEngine = keys[nextIndex];

        await storage.updateConfig({ layout: { searchEngine: nextEngine } });
        this.render();
      });
    }
  }
}

export const search = new SearchComponent('search-root');
