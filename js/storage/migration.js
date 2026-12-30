// Migration logic for Cyberpunk iHomepage Configuration
import { CONFIG_VERSION, DEFAULT_CONFIG } from './config.js';

export function migrateConfig(rawConfig) {
  if (!rawConfig || typeof rawConfig !== 'object') {
    return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  }

  let config = { ...rawConfig };

  // Version 0 or undefined -> Migrate to Version 1
  if (!config.version || config.version < CONFIG_VERSION) {
    config.version = CONFIG_VERSION;
  }

  // Ensure mandatory top-level objects exist
  config.appearance = { ...DEFAULT_CONFIG.appearance, ...(config.appearance || {}), wallpaperBlur: 0 };
  config.layout = { ...DEFAULT_CONFIG.layout, ...(config.layout || {}) };
  
  if (!Array.isArray(config.widgets)) {
    config.widgets = DEFAULT_CONFIG.widgets;
  }
  
  if (!Array.isArray(config.folders)) {
    config.folders = DEFAULT_CONFIG.folders;
  }
  
  if (!Array.isArray(config.websites)) {
    config.websites = DEFAULT_CONFIG.websites;
  }
  
  if (!Array.isArray(config.apps)) {
    config.apps = DEFAULT_CONFIG.apps;
  }

  // Consolidate the old second screen into the main page. Older saved
  // configurations may contain a "CTF Git Repo" tab in the Entertainment
  // Website Center; preserve its links in the main page's Cyber tab before
  // removing the now-unused second screen.
  const mainWebsiteCenter = config.widgets.find(
    widget => widget.type === 'websiteCenter' && (widget.page || 0) === 0
  );
  const entertainmentCenter = config.widgets.find(
    widget => widget.type === 'websiteCenter' &&
      (widget.settings?.title || '').toLowerCase() === 'entertainment'
  );
  const ctfTab = entertainmentCenter?.settings?.tabs?.find(
    tab => (tab.name || '').replace(/\s+/g, ' ').trim().toLowerCase() === 'ctf git repo'
  );

  if (mainWebsiteCenter && ctfTab) {
    mainWebsiteCenter.settings = mainWebsiteCenter.settings || {};
    mainWebsiteCenter.settings.tabs = Array.isArray(mainWebsiteCenter.settings.tabs)
      ? mainWebsiteCenter.settings.tabs
      : [];

    const cyberTab = mainWebsiteCenter.settings.tabs.find(
      tab => (tab.name || '').toLowerCase() === 'cyber'
    );

    if (cyberTab) {
      cyberTab.links = JSON.parse(JSON.stringify(ctfTab.links || []));
    } else {
      mainWebsiteCenter.settings.tabs.push({
        name: 'Cyber',
        links: JSON.parse(JSON.stringify(ctfTab.links || []))
      });
    }
    mainWebsiteCenter.settings.activeTab = 'Cyber';
  }

  // The second screen and its contents are no longer part of the homepage.
  config.widgets = config.widgets.filter(widget => (widget.page || 0) === 0);
  config.websites = config.websites.filter(website => (website.page || 0) === 0);
  config.folders = config.folders.filter(folder => (folder.page || 0) === 0);
  config.layout.enableMultiPages = false;
  config.layout.activePage = 0;
  config.layout.totalPages = 1;

  // Filter out any banned legacy widgets like RSS and Terminal
  config.widgets = config.widgets.filter(w => w.type !== 'rss' && w.type !== 'terminal');
  config.apps = config.apps.filter(a => a.id !== 'app-rss' && a.id !== 'app-terminal');
  config.websites = config.websites.filter(w => w.url !== 'app:terminal' && w.id !== 'app-desktop-terminal');

  return config;
}
