// Drag-and-Drop System for Grid Reordering and Folder Creation
import { storage } from '../storage/storage.js';

export class DragDropManager {
  constructor() {
    this.draggedItem = null;
    this.draggedType = null; // 'website' | 'folder'
    this.draggedId = null;
  }

  init() {
    // Event delegation on grid container
    const gridContainer = document.getElementById('grid-root');
    if (!gridContainer) return;

    this.attachDragListeners(gridContainer);
  }

  attachDragListeners(container) {
    const items = container.querySelectorAll('.grid-item-wrapper');

    items.forEach(el => {
      el.setAttribute('draggable', 'true');

      el.addEventListener('dragstart', (e) => {
        const websiteId = el.getAttribute('data-id');
        const folderId = el.getAttribute('data-folder-id');

        if (websiteId) {
          this.draggedType = 'website';
          this.draggedId = websiteId;
        } else if (folderId) {
          this.draggedType = 'folder';
          this.draggedId = folderId;
        }

        this.draggedItem = el;
        el.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', this.draggedId);
      });

      el.addEventListener('dragend', () => {
        el.classList.remove('is-dragging');
        document.querySelectorAll('.drop-target-hover').forEach(t => t.classList.remove('drop-target-hover'));
        this.draggedItem = null;
        this.draggedType = null;
        this.draggedId = null;
      });

      el.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';

        if (el !== this.draggedItem) {
          el.classList.add('drop-target-hover');
        }
      });

      el.addEventListener('dragleave', () => {
        el.classList.remove('drop-target-hover');
      });

      el.addEventListener('drop', async (e) => {
        e.preventDefault();
        el.classList.remove('drop-target-hover');

        if (!this.draggedId || el === this.draggedItem) return;

        const targetWebsiteId = el.getAttribute('data-id');
        const targetFolderId = el.getAttribute('data-folder-id');

        await this.handleDrop(this.draggedType, this.draggedId, targetWebsiteId, targetFolderId);
      });
    });
  }

  async handleDrop(draggedType, draggedId, targetWebsiteId, targetFolderId) {
    const config = await storage.loadConfig();

    // CASE 1: Website dragged onto another Website -> Create New Folder!
    if (draggedType === 'website' && targetWebsiteId && draggedId !== targetWebsiteId) {
      const siteA = config.websites.find(w => w.id === draggedId);
      const siteB = config.websites.find(w => w.id === targetWebsiteId);

      if (siteA && siteB) {
        // Generate new folder
        const newFolderId = `folder-${Date.now()}`;
        const newFolder = {
          id: newFolderId,
          name: `${siteB.name} & More`,
          icon: siteB.icon || 'folder',
          page: siteB.page || 0,
          order: siteB.order
        };

        // Put both into this new folder
        siteA.folderId = newFolderId;
        siteB.folderId = newFolderId;

        config.folders.push(newFolder);
        await storage.saveConfig(config);
        return;
      }
    }

    // CASE 2: Website dragged onto existing Folder -> Move into Folder
    if (draggedType === 'website' && targetFolderId) {
      const site = config.websites.find(w => w.id === draggedId);
      if (site) {
        site.folderId = targetFolderId;
        await storage.saveConfig(config);
        return;
      }
    }

    // CASE 3: Reordering on grid
    if (draggedType === 'website' && targetWebsiteId) {
      const siteA = config.websites.find(w => w.id === draggedId);
      const siteB = config.websites.find(w => w.id === targetWebsiteId);
      if (siteA && siteB) {
        const tempOrder = siteA.order;
        siteA.order = siteB.order;
        siteB.order = tempOrder;
        await storage.saveConfig(config);
        return;
      }
    }

    if (draggedType === 'folder' && targetFolderId) {
      const folderA = config.folders.find(f => f.id === draggedId);
      const folderB = config.folders.find(f => f.id === targetFolderId);
      if (folderA && folderB) {
        const tempOrder = folderA.order;
        folderA.order = folderB.order;
        folderB.order = tempOrder;
        await storage.saveConfig(config);
      }
    }
  }
}

export const dragDrop = new DragDropManager();
