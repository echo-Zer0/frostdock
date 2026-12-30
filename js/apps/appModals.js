// Built-in Interactive App Modals (Calculator, Clock, World Clock, Reading List, etc.)
import { Icons } from '../utils/icons.js';

export class AppModals {
  static async open(appKey) {
    const overlay = document.getElementById('app-modal-overlay');
    if (!overlay) return;

    let contentHtml = '';

    switch (appKey) {
      case 'calculator':
      case 'sci-calc':
        contentHtml = AppModals.renderCalculator(appKey === 'sci-calc');
        break;
      case 'minimalist-clock':
        contentHtml = AppModals.renderMinimalistClock();
        break;
      case 'world-clock':
        contentHtml = AppModals.renderWorldClock();
        break;
      case 'reading-list':
        contentHtml = AppModals.renderReadingList();
        break;
      case 'translator':
        contentHtml = AppModals.renderTranslator();
        break;
      case 'bookmarks':
        contentHtml = await AppModals.renderBookmarks();
        break;
      case 'history':
        contentHtml = AppModals.renderHistory();
        break;
      default:
        contentHtml = `<div style="padding: 30px; text-align: center;">App launched.</div>`;
    }

    overlay.innerHTML = contentHtml;
    overlay.classList.add('active');

    // Attach Close
    const closeBtn = overlay.querySelector('.close-modal-btn');
    closeBtn?.addEventListener('click', () => {
      overlay.classList.remove('active');
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
      }
    });

    // Attach App-Specific Events
    if (appKey === 'calculator' || appKey === 'sci-calc') {
      AppModals.initCalculatorEvents(overlay);
    } else if (appKey === 'reading-list') {
      AppModals.initReadingListEvents(overlay);
    } else if (appKey === 'bookmarks') {
      AppModals.initBookmarkEvents(overlay);
    } else if (appKey === 'world-clock') {
      AppModals.initWorldClockEvents(overlay);
    }
  }

  /* 1. CALCULATOR */
  static renderCalculator(scientific = false) {
    return `
      <div class="glass-panel modal-window animate-scale-in" style="width: ${scientific ? '420px' : '340px'}; padding: 24px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
          <span style="font-weight: 600; font-size: 16px; color: var(--accent-primary);">${scientific ? 'Scientific Calculator' : 'Calculator'}</span>
          <button class="glass-btn close-modal-btn" style="padding: 6px; border-radius: 50%;">${Icons.close}</button>
        </div>
        <div id="calc-display" style="background: rgba(0,0,0,0.4); border: 1px solid var(--glass-border); border-radius: 14px; padding: 16px; text-align: right; font-size: 32px; font-weight: 300; color: #fff; margin-bottom: 16px; overflow: hidden; min-height: 64px;">0</div>
        
        ${scientific ? `
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 8px;">
            <button class="glass-btn calc-btn" data-val="sin">sin</button>
            <button class="glass-btn calc-btn" data-val="cos">cos</button>
            <button class="glass-btn calc-btn" data-val="tan">tan</button>
            <button class="glass-btn calc-btn" data-val="sqrt">√</button>
            <button class="glass-btn calc-btn" data-val="pi">π</button>
            <button class="glass-btn calc-btn" data-val="pow">x²</button>
            <button class="glass-btn calc-btn" data-val="(">(</button>
            <button class="glass-btn calc-btn" data-val=")">)</button>
          </div>
        ` : ''}

        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;">
          <button class="glass-btn glass-btn-danger calc-btn" data-val="C">C</button>
          <button class="glass-btn calc-btn" data-val="+/-">±</button>
          <button class="glass-btn calc-btn" data-val="%">%</button>
          <button class="glass-btn glass-btn-primary calc-btn" data-val="/">÷</button>
          
          <button class="glass-btn calc-btn" data-val="7">7</button>
          <button class="glass-btn calc-btn" data-val="8">8</button>
          <button class="glass-btn calc-btn" data-val="9">9</button>
          <button class="glass-btn glass-btn-primary calc-btn" data-val="*">×</button>
          
          <button class="glass-btn calc-btn" data-val="4">4</button>
          <button class="glass-btn calc-btn" data-val="5">5</button>
          <button class="glass-btn calc-btn" data-val="6">6</button>
          <button class="glass-btn glass-btn-primary calc-btn" data-val="-">-</button>
          
          <button class="glass-btn calc-btn" data-val="1">1</button>
          <button class="glass-btn calc-btn" data-val="2">2</button>
          <button class="glass-btn calc-btn" data-val="3">3</button>
          <button class="glass-btn glass-btn-primary calc-btn" data-val="+">+</button>
          
          <button class="glass-btn calc-btn" data-val="0" style="grid-column: span 2;">0</button>
          <button class="glass-btn calc-btn" data-val=".">.</button>
          <button class="glass-btn glass-btn-primary calc-btn" data-val="=">=</button>
        </div>
      </div>
    `;
  }

  static initCalculatorEvents(overlay) {
    const display = overlay.querySelector('#calc-display');
    let expr = '';

    overlay.querySelectorAll('.calc-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-val');
        if (val === 'C') {
          expr = '';
          display.textContent = '0';
        } else if (val === '=') {
          try {
            // Safe evaluation
            const sanitized = expr.replace(/×/g, '*').replace(/÷/g, '/');
            const result = Function(`'use strict'; return (${sanitized})`)();
            display.textContent = String(result);
            expr = String(result);
          } catch {
            display.textContent = 'Error';
            expr = '';
          }
        } else if (val === 'sqrt') {
          try {
            expr = String(Math.sqrt(parseFloat(display.textContent || '0')));
            display.textContent = expr;
          } catch { display.textContent = 'Error'; }
        } else if (val === 'pow') {
          try {
            expr = String(Math.pow(parseFloat(display.textContent || '0'), 2));
            display.textContent = expr;
          } catch { display.textContent = 'Error'; }
        } else if (val === 'sin') {
          try {
            expr = String(Math.sin(parseFloat(display.textContent || '0') * Math.PI / 180));
            display.textContent = expr;
          } catch { display.textContent = 'Error'; }
        } else if (val === 'cos') {
          try {
            expr = String(Math.cos(parseFloat(display.textContent || '0') * Math.PI / 180));
            display.textContent = expr;
          } catch { display.textContent = 'Error'; }
        } else if (val === 'tan') {
          try {
            expr = String(Math.tan(parseFloat(display.textContent || '0') * Math.PI / 180));
            display.textContent = expr;
          } catch { display.textContent = 'Error'; }
        } else if (val === 'pi') {
          expr += String(Math.PI);
          display.textContent = expr;
        } else {
          expr += val;
          display.textContent = expr;
        }
      });
    });
  }

  /* 2. MINIMALIST CLOCK */
  static renderMinimalistClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateStr = now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return `
      <div class="glass-panel modal-window animate-scale-in" style="width: 520px; padding: 48px; text-align: center;">
        <button class="glass-btn close-modal-btn" style="position: absolute; top: 16px; right: 16px; padding: 6px; border-radius: 50%;">${Icons.close}</button>
        <div style="font-size: 68px; font-weight: 200; letter-spacing: 4px; color: var(--accent-primary); text-shadow: 0 0 24px var(--accent-glow);">
          ${timeStr}
        </div>
        <div style="font-size: 16px; color: var(--text-secondary); margin-top: 14px; letter-spacing: 1px;">
          ${dateStr}
        </div>
        <div style="margin-top: 32px; display: inline-flex; gap: 8px;">
          <span style="font-size: 12px; padding: 4px 12px; border-radius: 12px; background: rgba(0,240,255,0.15); color: var(--accent-primary); border: 1px solid rgba(0,240,255,0.3);">IMMERSIVE CYBER HUD</span>
        </div>
      </div>
    `;
  }

  /* 3. WORLD CLOCK */
  static renderWorldClock() {
    const cities = [
      { name: 'Tokyo', tz: 'Asia/Tokyo' },
      { name: 'London', tz: 'Europe/London' },
      { name: 'New York', tz: 'America/New_York' },
      { name: 'San Francisco', tz: 'America/Los_Angeles' },
      { name: 'Sydney', tz: 'Australia/Sydney' },
      { name: 'Paris', tz: 'Europe/Paris' }
    ];

    const cardsHtml = cities.map(c => {
      const now = new Date();
      const time = now.toLocaleTimeString('en-US', { timeZone: c.tz, hour: '2-digit', minute: '2-digit' });
      return `
        <div class="glass-card" style="padding: 14px 18px; display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-weight: 600; font-size: 15px; color: #fff;">${c.name}</div>
            <div style="font-size: 12px; color: var(--text-muted);">${c.tz}</div>
          </div>
          <div style="font-size: 22px; font-weight: 300; color: var(--accent-primary);">${time}</div>
        </div>
      `;
    }).join('');

    return `
      <div class="glass-panel modal-window animate-scale-in" style="width: 440px; padding: 24px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
          <span style="font-weight: 600; font-size: 17px; color: var(--accent-primary);">World Clock</span>
          <button class="glass-btn close-modal-btn" style="padding: 6px; border-radius: 50%;">${Icons.close}</button>
        </div>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${cardsHtml}
        </div>
      </div>
    `;
  }

  static initWorldClockEvents(overlay) {}

  /* 4. READING LIST */
  static renderReadingList() {
    const list = JSON.parse(localStorage.getItem('cyber_reading_list') || '[]');
    const itemsHtml = list.map((item, idx) => `
      <div class="glass-card" style="padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px;">
        <div style="overflow: hidden;">
          <a href="${item.url}" target="_blank" style="font-weight: 500; font-size: 14px; color: #fff; text-decoration: none; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.title}</a>
          <span style="font-size: 11px; color: var(--text-muted);">${new URL(item.url).hostname}</span>
        </div>
        <button class="glass-btn delete-reading-btn" data-idx="${idx}" style="padding: 4px 8px; border-radius: 8px;">
          ${Icons.trash}
        </button>
      </div>
    `).join('');

    return `
      <div class="glass-panel modal-window animate-scale-in" style="width: 480px; padding: 24px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px;">
          <span style="font-weight: 600; font-size: 17px; color: var(--accent-primary);">Reading List</span>
          <button class="glass-btn close-modal-btn" style="padding: 6px; border-radius: 50%;">${Icons.close}</button>
        </div>
        <div style="display: flex; gap: 8px; margin-bottom: 18px;">
          <input type="text" id="rl-title" class="glass-input" placeholder="Title..." />
          <input type="text" id="rl-url" class="glass-input" placeholder="https://..." />
          <button id="add-reading-btn" class="glass-btn glass-btn-primary" style="white-space: nowrap;">Add</button>
        </div>
        <div id="reading-list-items" style="display: flex; flex-direction: column; gap: 8px; max-height: 280px; overflow-y: auto;">
          ${itemsHtml.length > 0 ? itemsHtml : '<div style="color: var(--text-muted); text-align: center; padding: 20px;">No saved reading items yet.</div>'}
        </div>
      </div>
    `;
  }

  static initReadingListEvents(overlay) {
    const addBtn = overlay.querySelector('#add-reading-btn');
    const titleInput = overlay.querySelector('#rl-title');
    const urlInput = overlay.querySelector('#rl-url');

    addBtn?.addEventListener('click', () => {
      const title = titleInput.value.trim();
      const url = urlInput.value.trim();
      if (!title || !url) return;

      const list = JSON.parse(localStorage.getItem('cyber_reading_list') || '[]');
      list.push({ title, url: url.startsWith('http') ? url : `https://${url}`, date: Date.now() });
      localStorage.setItem('cyber_reading_list', JSON.stringify(list));
      AppModals.open('reading-list');
    });

    overlay.querySelectorAll('.delete-reading-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-idx'));
        const list = JSON.parse(localStorage.getItem('cyber_reading_list') || '[]');
        list.splice(idx, 1);
        localStorage.setItem('cyber_reading_list', JSON.stringify(list));
        AppModals.open('reading-list');
      });
    });
  }

  /* 5. TRANSLATOR */
  static renderTranslator() {
    return `
      <div class="glass-panel modal-window animate-scale-in" style="width: 480px; padding: 24px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px;">
          <span style="font-weight: 600; font-size: 17px; color: var(--accent-primary);">Translator</span>
          <button class="glass-btn close-modal-btn" style="padding: 6px; border-radius: 50%;">${Icons.close}</button>
        </div>
        <div style="display: flex; gap: 10px; margin-bottom: 12px;">
          <select class="glass-input" style="flex: 1;"><option>English</option><option>Spanish</option><option>French</option><option>German</option><option>Japanese</option></select>
          <span style="display: flex; align-items: center; color: var(--accent-primary);">⇄</span>
          <select class="glass-input" style="flex: 1;"><option>Spanish</option><option>English</option><option>French</option><option>German</option><option>Japanese</option></select>
        </div>
        <textarea class="glass-input" style="height: 100px; resize: none; margin-bottom: 12px;" placeholder="Enter text to translate..."></textarea>
        <button class="glass-btn glass-btn-primary" style="width: 100%;">Translate Text</button>
      </div>
    `;
  }

  /* 6. BOOKMARKS */
  static async renderBookmarks() {
    const tree = await AppModals.getBookmarkTree();
    const orderedTree = [...tree].sort((a, b) => {
      const aIsBar = /bookmarks bar/i.test(a.title || '');
      const bIsBar = /bookmarks bar/i.test(b.title || '');
      return Number(bIsBar) - Number(aIsBar);
    });
    const itemsHtml = orderedTree.map(root => AppModals.renderBookmarkFolder(root, 0, true)).join('');

    return `
      <div class="glass-panel modal-window bookmarks-modal animate-scale-in">
        <div class="bookmarks-header">
          <div>
            <div class="bookmarks-title">Bookmarks</div>
            <div class="bookmarks-subtitle">Organize your saved pages</div>
          </div>
          <div class="bookmarks-toolbar">
            <button class="glass-btn close-modal-btn bookmarks-close-btn" title="Close">${Icons.close}</button>
          </div>
        </div>
        <div class="bookmarks-list">
          ${itemsHtml || '<div class="bookmarks-empty">No bookmarks found.</div>'}
        </div>
      </div>
    `;
  }

  /**
   * Return the native bookmark tree so the UI can preserve folder hierarchy.
   * chrome.bookmarks.getTree uses callbacks in older Chromium versions, so
   * keep the wrapper callback-based for compatibility with Brave.
   */
  static getBookmarkTree() {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.bookmarks?.getTree) {
        resolve([]);
        return;
      }

      try {
        chrome.bookmarks.getTree((tree) => {
          // Reading lastError prevents an unchecked extension API error from
          // appearing in the console when the permission is unavailable.
          if (chrome.runtime?.lastError) {
            resolve([]);
            return;
          }

          resolve(tree || []);
        });
      } catch {
        resolve([]);
      }
    });
  }

  static renderBookmarkFolder(folder, depth = 0, isRoot = false) {
    const children = folder.children || [];
    const folders = children.filter(node => !node.url);
    const bookmarks = children.filter(node => node.url && /^(https?|ftp):/i.test(node.url));
    const folderTitle = AppModals.escapeHtml(folder.title || 'Bookmarks');
    const folderId = AppModals.escapeHtml(folder.id);

    return `
      <section class="bookmark-folder bookmark-folder-collapsed" style="--bookmark-depth: ${depth};">
        <div class="bookmark-folder-row ${isRoot ? 'bookmark-root-folder' : ''}" data-folder-id="${folderId}">
          <span class="bookmark-folder-chevron">${Icons.chevronRight}</span>
          <span class="bookmark-folder-icon">${Icons.folder}</span>
          <span class="bookmark-folder-name">${folderTitle}</span>
          <span class="bookmark-folder-count">${folders.length + bookmarks.length}</span>
        </div>
        <div class="bookmark-folder-children">
          ${folders.map(child => AppModals.renderBookmarkFolder(child, depth + 1)).join('')}
          ${bookmarks.map(bookmark => AppModals.renderBookmarkItem(bookmark, depth + 1)).join('')}
        </div>
      </section>
    `;
  }

  static renderBookmarkItem(bookmark, depth) {
    const title = AppModals.escapeHtml(bookmark.title || bookmark.url);
    const url = AppModals.escapeHtml(bookmark.url);
    const domain = AppModals.escapeHtml(AppModals.getBookmarkDomain(bookmark.url));

    return `
      <a href="${url}" target="_blank" rel="noopener noreferrer" class="bookmark-item" style="--bookmark-depth: ${depth};" title="${title}">
        <span class="bookmark-favicon">${Icons.defaultWeb}</span>
        <span class="bookmark-item-title">${title}</span>
        <span class="bookmark-item-domain">${domain}</span>
      </a>
    `;
  }

  static getBookmarkDomain(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  }

  static initBookmarkEvents(overlay) {
    overlay.querySelectorAll('.bookmark-folder-row').forEach(row => {
      row.addEventListener('click', () => {
        const folder = row.closest('.bookmark-folder');
        folder?.classList.toggle('bookmark-folder-collapsed');
      });
    });

    overlay.querySelector('#new-bookmark-folder-btn')?.addEventListener('click', async () => {
      const parentId = await AppModals.getDefaultBookmarkParent();
      await AppModals.createBookmarkFolder(parentId);
    });

    overlay.querySelectorAll('.new-child-folder-btn').forEach(button => {
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        await AppModals.createBookmarkFolder(button.dataset.folderId);
      });
    });

    overlay.querySelectorAll('.rename-folder-btn').forEach(button => {
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const folder = await AppModals.getBookmarkNode(button.dataset.folderId);
        if (!folder) return;
        const title = window.prompt('Rename folder', folder.title);
        if (title?.trim()) await AppModals.updateBookmarkFolder(folder.id, title.trim());
      });
    });

    overlay.querySelectorAll('.delete-folder-btn').forEach(button => {
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const folder = await AppModals.getBookmarkNode(button.dataset.folderId);
        if (!folder || !window.confirm(`Delete "${folder.title}" and its contents?`)) return;
        await AppModals.deleteBookmarkFolder(folder.id);
      });
    });
  }

  static async getBookmarkNode(id) {
    const tree = await AppModals.getBookmarkTree();
    let found = null;
    const visit = (nodes) => nodes.some(node => {
      if (node.id === id) {
        found = node;
        return true;
      }
      return node.children && visit(node.children);
    });
    visit(tree);
    return found;
  }

  static async getDefaultBookmarkParent() {
    const tree = await AppModals.getBookmarkTree();
    const other = tree.find(node => /other bookmarks/i.test(node.title || ''));
    return other?.id || tree[0]?.id || null;
  }

  static async createBookmarkFolder(parentId) {
    const title = window.prompt('New folder name', 'New folder');
    if (!title?.trim() || !parentId || typeof chrome === 'undefined' || !chrome.bookmarks?.create) return;
    await new Promise(resolve => chrome.bookmarks.create({ parentId, title: title.trim() }, resolve));
    AppModals.open('bookmarks');
  }

  static async updateBookmarkFolder(id, title) {
    if (typeof chrome === 'undefined' || !chrome.bookmarks?.update) return;
    await new Promise(resolve => chrome.bookmarks.update(id, { title }, resolve));
    AppModals.open('bookmarks');
  }

  static async deleteBookmarkFolder(id) {
    if (typeof chrome === 'undefined' || (!chrome.bookmarks?.removeTree && !chrome.bookmarks?.remove)) return;
    await new Promise(resolve => {
      if (chrome.bookmarks.removeTree) chrome.bookmarks.removeTree(id, resolve);
      else chrome.bookmarks.remove(id, resolve);
    });
    AppModals.open('bookmarks');
  }

  static escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    }[character]));
  }

  /* 7. HISTORY */
  static renderHistory() {
    return `
      <div class="glass-panel modal-window animate-scale-in" style="width: 480px; padding: 24px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px;">
          <span style="font-weight: 600; font-size: 17px; color: var(--accent-primary);">History</span>
          <button class="glass-btn close-modal-btn" style="padding: 6px; border-radius: 50%;">${Icons.close}</button>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px; max-height: 320px; overflow-y: auto;">
          <div class="glass-card" style="padding: 10px 14px; display: flex; justify-content: space-between;">
            <span style="color: #fff;">YouTube - Video Playback</span>
            <span style="font-size: 11px; color: var(--text-muted);">Today 14:22</span>
          </div>
          <div class="glass-card" style="padding: 10px 14px; display: flex; justify-content: space-between;">
            <span style="color: #fff;">ChatGPT - Conversational AI</span>
            <span style="font-size: 11px; color: var(--text-muted);">Today 12:10</span>
          </div>
        </div>
      </div>
    `;
  }
}
