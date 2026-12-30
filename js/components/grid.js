// Desktop Grid Component: Widgets, Websites, Apps & Multi-page Carousel with Smooth Sliding Transition
import { storage } from '../storage/storage.js';
import { Icons, getIconSvg, getIconBackground } from '../utils/icons.js';
import { WeatherWidget } from '../widgets/weather.js';
import { CalendarWidget } from '../widgets/calendar.js';
import { WebsiteCenterWidget } from '../widgets/websiteCenter.js';
import { ClockWidget } from '../widgets/clock.js';
import { FolderComponent } from './folder.js';
import { dragDrop } from './dragdrop.js';
import { AppModals } from '../apps/appModals.js';
import { FaviconService } from '../utils/favicon.js';

export class GridComponent {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.activePage = 0;
    this.totalPages = 2;
    this.isSliding = false;
    this.accumulatedDelta = 0;
    this.wheelListenerAttached = false;
    this.keyListenerAttached = false;
  }

  async render() {
    if (!this.container) return;

    const config = await storage.loadConfig();
    this.activePage = config.layout.activePage || 0;
    this.totalPages = config.layout.totalPages || 2;

    // Filter widgets and items for pages
    let pagesHtml = '';

    for (let pageIdx = 0; pageIdx < this.totalPages; pageIdx++) {
      pagesHtml += `
        <div class="screen-page" data-page="${pageIdx}">
          <div class="screen-page-content">
            ${this.renderPageContent(config, pageIdx)}
          </div>
        </div>
      `;
    }

    // Pagination dots (indicators)
    let dotsHtml = '';
    for (let i = 0; i < this.totalPages; i++) {
      dotsHtml += `
        <div class="page-dot ${i === this.activePage ? 'active' : ''}" data-page="${i}" title="Screen ${i + 1}"></div>
      `;
    }

    this.container.innerHTML = `
      <div class="screens-viewport" id="screens-viewport">
        <!-- Horizontal Sliding Screens Track -->
        <div class="screens-track" id="screens-track" style="transform: translateX(-${this.activePage * 100}%);">
          ${pagesHtml}
        </div>
      </div>

      <div class="pagination-dots">
        ${dotsHtml}
      </div>
    `;

    this.attachEvents(config);
    this.setupScrollNavigation(config);
    this.setupKeyNavigation();
    dragDrop.init();
  }

  renderPageContent(config, pageIdx) {
    const pageWidgets = config.widgets.filter(w => w.page === pageIdx && w.enabled);
    const pageWebsites = config.websites.filter(w => (w.page === pageIdx || (!w.page && pageIdx === 0)) && !w.folderId);
    const pageFolders = config.folders.filter(f => (f.page === pageIdx || (!f.page && pageIdx === 0)));

    if (pageIdx === 1) {
      // Screen 2 Layout: Wide Categories (Entertainment, AI, Work, etc.)
      const widgetsHtml = pageWidgets.map(w => {
        if (w.type === 'websiteCenter') return WebsiteCenterWidget.render(w);
        return '';
      }).join('');

      return `
        <div style="grid-column: span 2; display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 24px; width: 100%;">
          ${widgetsHtml}
        </div>
      `;
    }

    // Screen 1 Layout: Left Widgets Column, Right Shortcuts Grid
    const weatherWidget = pageWidgets.find(w => w.type === 'weather');
    const calWidget = pageWidgets.find(w => w.type === 'calendar');
    const centerWidget = pageWidgets.find(w => w.type === 'websiteCenter');
    const clockWidget = pageWidgets.find(w => w.type === 'clock');

    let widgetsColHtml = `
      <div class="widgets-column">
        <div class="widgets-row">
          ${weatherWidget ? WeatherWidget.render(weatherWidget) : ''}
          ${calWidget ? CalendarWidget.render(calWidget) : ''}
        </div>
        ${centerWidget ? WebsiteCenterWidget.render(centerWidget) : ''}
        ${clockWidget ? ClockWidget.render(clockWidget) : ''}
      </div>
    `;

    // Right column: Websites + Folders sorted by order
    const combinedItems = [
      ...pageWebsites.map(w => ({ type: 'website', data: w, order: w.order })),
      ...pageFolders.map(f => ({ type: 'folder', data: f, order: f.order }))
    ].sort((a, b) => (a.order || 0) - (b.order || 0));

    const itemsGridHtml = `
      <div class="items-grid-column">
        ${combinedItems.map(item => {
          if (item.type === 'folder') {
            const inside = config.websites.filter(w => w.folderId === item.data.id);
            return FolderComponent.renderSquircle(item.data, inside);
          } else {
            const site = item.data;
            const bg = getIconBackground(site.icon);
            const favSrc = !site.isApp && site.url ? FaviconService.getCachedFavicon(site.url) : null;

            return `
              <div class="grid-item-wrapper" data-id="${site.id}" data-url="${site.url}" title="${site.name}">
                <div class="squircle-icon" style="background: ${bg};">
                  <div style="width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;">
                    ${site.isApp ? getIconSvg(site.icon) : FaviconService.renderIconHtml(favSrc, site.icon || 'defaultWeb', 'squircle-favicon-img', site.url)}
                  </div>
                </div>
                <div class="grid-item-label">${site.name}</div>
              </div>
            `;
          }
        }).join('')}
      </div>
    `;

    return widgetsColHtml + itemsGridHtml;
  }

  attachEvents(config) {
    // Pagination Dot Clicks -> Slide to target page
    const dots = this.container.querySelectorAll('.page-dot');
    dots.forEach(dot => {
      dot.addEventListener('click', async () => {
        const targetPage = parseInt(dot.getAttribute('data-page'));
        await this.goToPage(targetPage);
      });
    });

    // Floating Arrow Clicks -> Slide to prev/next screen
    const prevBtn = document.getElementById('slide-prev-btn');
    const nextBtn = document.getElementById('slide-next-btn');

    prevBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.goToPage(this.activePage - 1);
    });

    nextBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.goToPage(this.activePage + 1);
    });

    // Attach Widget Specific Events
    config.widgets.forEach(w => {
      if (w.type === 'weather') WeatherWidget.attachEvents(w);
      if (w.type === 'calendar') CalendarWidget.attachEvents(w);
      if (w.type === 'websiteCenter') WebsiteCenterWidget.attachEvents(w);
      if (w.type === 'clock') ClockWidget.attachEvents(w);
    });

    // Item Clicks (Websites, Built-in Apps, Folders)
    const itemEls = this.container.querySelectorAll('.grid-item-wrapper');
    itemEls.forEach(el => {
      el.addEventListener('click', (e) => {
        const folderId = el.getAttribute('data-folder-id');
        const url = el.getAttribute('data-url');

        if (folderId) {
          FolderComponent.openModal(folderId);
          return;
        }

        if (url) {
          if (url.startsWith('app:')) {
            const appKey = url.replace('app:', '');
            AppModals.open(appKey);
            return;
          }

          if (config.layout.openInNewTab) {
            window.open(url, '_blank');
          } else {
            window.location.href = url;
          }
        }
      });
    });
  }

  /* KEYBOARD ARROW NAVIGATION */
  setupKeyNavigation() {
    if (this.keyListenerAttached) return;
    this.keyListenerAttached = true;

    window.addEventListener('keydown', (e) => {
      // Ignore if user is currently typing in an input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        return;
      }
      // Ignore if any modal is active
      if (document.querySelector('.modal-overlay.active')) {
        return;
      }

      if (e.key === 'ArrowRight') {
        this.goToPage(this.activePage + 1);
      } else if (e.key === 'ArrowLeft') {
        this.goToPage(this.activePage - 1);
      }
    });
  }

  /* SCROLL-BASED HORIZONTAL SLIDING SCREEN NAVIGATION */
  setupScrollNavigation(config) {
    if (this.wheelListenerAttached) return;
    this.wheelListenerAttached = true;

    window.addEventListener('wheel', async (e) => {
      // 1. Do not intercept if any modal, drawer, or context menu is active
      if (
        document.querySelector('.modal-overlay.active') ||
        document.getElementById('custom-context-menu')?.classList.contains('active')
      ) {
        return;
      }

      // 2. Do not break normal scrolling inside a scrollable container
      let target = (e.target instanceof Element) ? e.target : null;
      let isInsideScrollable = false;
      while (target && target !== document.body && target !== document.documentElement) {
        try {
          const style = window.getComputedStyle(target);
          const overflowY = style.overflowY;
          if (
            (overflowY === 'auto' || overflowY === 'scroll') &&
            target.scrollHeight > target.clientHeight
          ) {
            if (e.deltaY > 0 && target.scrollTop + target.clientHeight < target.scrollHeight - 2) {
              isInsideScrollable = true;
              break;
            }
            if (e.deltaY < 0 && target.scrollTop > 2) {
              isInsideScrollable = true;
              break;
            }
          }
        } catch (err) {}
        target = target.parentElement;
      }

      if (isInsideScrollable) {
        return; // Allow sub-element to scroll naturally
      }

      // 3. Sliding Lock & Debounce
      if (this.isSliding) {
        e.preventDefault();
        return;
      }

      // Use whichever scroll direction has larger magnitude (supports mouse wheel down or trackpad horizontal swipe)
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      this.accumulatedDelta += delta;
      const THRESHOLD = 35;

      if (Math.abs(this.accumulatedDelta) >= THRESHOLD) {
        e.preventDefault();
        const direction = this.accumulatedDelta > 0 ? 1 : -1;
        this.accumulatedDelta = 0;

        const targetPage = this.activePage + direction;
        if (targetPage >= 0 && targetPage < this.totalPages) {
          await this.goToPage(targetPage);
        } else {
          this.accumulatedDelta = 0;
        }
      }
    }, { passive: false });
  }

  /* SMOOTH SLIDING TRANSITION TO PAGE */
  async goToPage(targetPage) {
    if (targetPage < 0 || targetPage >= this.totalPages) return;
    if (this.activePage === targetPage && !this.isSliding) return;

    this.activePage = targetPage;
    this.isSliding = true;

    const track = document.getElementById('screens-track');
    if (track) {
      track.style.transition = 'transform 0.58s cubic-bezier(0.22, 1, 0.36, 1)';
      track.style.transform = `translateX(-${targetPage * 100}%)`;
    }

    // Update pagination dots
    const dots = this.container.querySelectorAll('.page-dot');
    dots.forEach((d, idx) => {
      if (idx === targetPage) {
        d.classList.add('active');
      } else {
        d.classList.remove('active');
      }
    });

    // Update floating slide navigation buttons
    const prevBtn = document.getElementById('slide-prev-btn');
    const nextBtn = document.getElementById('slide-next-btn');
    if (prevBtn) {
      if (targetPage === 0) prevBtn.classList.add('hidden');
      else prevBtn.classList.remove('hidden');
    }
    if (nextBtn) {
      if (targetPage >= this.totalPages - 1) nextBtn.classList.add('hidden');
      else nextBtn.classList.remove('hidden');
    }

    // Silently save configuration without triggering grid.render() reload
    const config = await storage.loadConfig();
    config.layout.activePage = targetPage;
    await storage.saveConfig(config, false); // notify = false!

    // Reset sliding state after animation finishes
    setTimeout(() => {
      this.isSliding = false;
      this.accumulatedDelta = 0;
    }, 600);
  }
}

export const grid = new GridComponent('grid-root');
