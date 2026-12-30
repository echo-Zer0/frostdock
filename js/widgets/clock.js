// Minimalist Digital Clock Widget Component
export class ClockWidget {
  static render(widgetData) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateStr = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

    return `
      <div class="glass-card" id="widget-${widgetData.id}" style="padding: 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 140px; text-align: center;">
        <div class="clock-display" style="font-size: 38px; font-weight: 200; letter-spacing: 2px; color: var(--accent-primary); text-shadow: 0 0 12px var(--accent-glow);">
          ${timeStr}
        </div>
        <div style="font-size: 13px; color: var(--text-secondary); margin-top: 6px; letter-spacing: 1px; text-transform: uppercase;">
          ${dateStr}
        </div>
      </div>
    `;
  }

  static attachEvents(widgetData) {
    const widgetEl = document.getElementById(`widget-${widgetData.id}`);
    if (!widgetEl) return;
    const clockDisplay = widgetEl.querySelector('.clock-display');
    if (!clockDisplay) return;

    const interval = setInterval(() => {
      if (!document.getElementById(`widget-${widgetData.id}`)) {
        clearInterval(interval);
        return;
      }
      const now = new Date();
      clockDisplay.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }, 1000);
  }
}
