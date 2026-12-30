// Central Storage Layer for Brave / Chromium Extension
import { DEFAULT_CONFIG } from './config.js';
import { migrateConfig } from './migration.js';

const STORAGE_KEY = 'ihomepage_cyberpunk_config';

class StorageManager {
  constructor() {
    this.cachedConfig = null;
    this.listeners = new Set();
  }

  isChromeStorageAvailable() {
    return typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  }

  async loadConfig() {
    if (this.cachedConfig) {
      return this.cachedConfig;
    }

    try {
      if (this.isChromeStorageAvailable()) {
        const result = await new Promise((resolve) => {
          chrome.storage.local.get([STORAGE_KEY], (items) => {
            resolve(items ? items[STORAGE_KEY] : null);
          });
        });

        if (result) {
          this.cachedConfig = migrateConfig(result);
          return this.cachedConfig;
        }
      }

      // Fallback to localStorage
      const localData = localStorage.getItem(STORAGE_KEY);
      if (localData) {
        const parsed = JSON.parse(localData);
        this.cachedConfig = migrateConfig(parsed);
        return this.cachedConfig;
      }
    } catch (e) {
      console.warn('Failed to read config from storage, using defaults:', e);
    }

    // Default configuration
    this.cachedConfig = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    await this.saveConfig(this.cachedConfig);
    return this.cachedConfig;
  }

  async saveConfig(newConfig, notify = true) {
    this.cachedConfig = migrateConfig(newConfig);

    try {
      if (this.isChromeStorageAvailable()) {
        await new Promise((resolve) => {
          chrome.storage.local.set({ [STORAGE_KEY]: this.cachedConfig }, resolve);
        });
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.cachedConfig));
    } catch (e) {
      console.error('Failed to write config to storage:', e);
    }

    if (notify) {
      this.notifyListeners();
    }
    return this.cachedConfig;
  }

  async updateConfig(partialUpdates) {
    const current = await this.loadConfig();
    const updated = {
      ...current,
      ...partialUpdates,
      appearance: { ...(current.appearance || {}), ...(partialUpdates.appearance || {}) },
      layout: { ...(current.layout || {}), ...(partialUpdates.layout || {}) }
    };
    return await this.saveConfig(updated);
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notifyListeners() {
    for (const listener of this.listeners) {
      try {
        listener(this.cachedConfig);
      } catch (e) {
        console.error('Error in config listener callback:', e);
      }
    }
  }

  exportConfig() {
    if (!this.cachedConfig) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.cachedConfig, null, 2));
    const downloadAnchor = document.createElement('a');
    const filename = `ihomepage-cyberpunk-backup-${new Date().toISOString().slice(0, 10)}.json`;
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }

  async importConfig(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid JSON format');
      }
      const migrated = migrateConfig(parsed);
      await this.saveConfig(migrated);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  async resetConfig() {
    this.cachedConfig = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    await this.saveConfig(this.cachedConfig);
    return this.cachedConfig;
  }
}

export const storage = new StorageManager();
