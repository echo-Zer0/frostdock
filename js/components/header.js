// Header Component: Top Navigation Bar with iHomepage Button
import { Icons } from '../utils/icons.js';
import { menuDrawer } from '../modals/menuDrawer.js';

export class HeaderComponent {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <nav class="top-nav">
        <!-- Top Left FrostDock Button -->
        <button id="ihomepage-toggle-btn" class="ihomepage-btn" title="Open FrostDock Options">
          ${Icons.ihomepage}
          <span>FrostDock</span>
          <span class="ihomepage-badge">v4.2.0</span>
        </button>

        <!-- Top Right System / Clock Pill -->
        <div class="top-right-bar">
          <div class="status-pill">
            <div class="live-dot"></div>
            <span id="header-clock">--:--</span>
          </div>
        </div>
      </nav>
    `;

    this.attachEvents();
    this.startClock();
  }

  attachEvents() {
    const btn = document.getElementById('ihomepage-toggle-btn');
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        menuDrawer.toggle();
      });
    }
  }

  startClock() {
    const clockEl = document.getElementById('header-clock');
    if (!clockEl) return;

    const updateTime = () => {
      const now = new Date();
      clockEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    updateTime();
    setInterval(updateTime, 1000);
  }
}

export const header = new HeaderComponent('header-root');
