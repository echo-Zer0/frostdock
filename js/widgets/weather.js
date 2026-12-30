// Weather Widget Component
import { storage } from '../storage/storage.js';

export class WeatherWidget {
  static render(widgetData) {
    const s = widgetData.settings || {};
    const city = s.city || 'Rajshahi';
    const temp = s.temp || '91°';
    const condition = s.condition || 'Cloudy';
    const high = s.high || '91°';
    const low = s.low || '79°';
    const unit = s.tempUnit || 'F';

    return `
      <div class="widget-wrapper" style="flex: 1;">
        <div class="glass-card weather-card" id="widget-${widgetData.id}">
          <div class="weather-top">
            <div class="weather-city">${city}</div>
            <div class="weather-temp" id="weather-temp-val" title="Click to toggle °F / °C" style="cursor: pointer;">${temp}</div>
          </div>
          <div class="weather-footer">
            <div style="display: flex; align-items: center; gap: 6px;">
              <span style="font-size: 16px;">☁️</span>
              <span>${condition}</span>
            </div>
            <div>H:${high} L:${low}</div>
          </div>
        </div>
        <div class="widget-caption">Weather</div>
      </div>
    `;
  }

  static attachEvents(widgetData) {
    const tempEl = document.querySelector(`#widget-${widgetData.id} #weather-temp-val`);
    if (tempEl) {
      tempEl.addEventListener('click', async () => {
        const config = await storage.loadConfig();
        const currentUnit = config.layout.tempUnit || 'F';
        const newUnit = currentUnit === 'F' ? 'C' : 'F';
        
        let newTemp = '91°';
        let newHigh = '91°';
        let newLow = '79°';

        if (newUnit === 'C') {
          newTemp = '33°';
          newHigh = '33°';
          newLow = '26°';
        }

        const updatedWidgets = config.widgets.map(w => {
          if (w.id === widgetData.id) {
            return {
              ...w,
              settings: {
                ...w.settings,
                temp: newTemp,
                high: newHigh,
                low: newLow,
                tempUnit: newUnit
              }
            };
          }
          return w;
        });

        await storage.updateConfig({ 
          widgets: updatedWidgets, 
          layout: { ...config.layout, tempUnit: newUnit } 
        });
      });
    }
  }
}
