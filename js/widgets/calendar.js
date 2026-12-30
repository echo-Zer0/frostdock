// Calendar Widget Component
export class CalendarWidget {
  static render(widgetData) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const currentDate = now.getDate();

    const monthNames = [
      'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
      'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
    ];

    const monthName = monthNames[currentMonth];

    // Calculate days
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();

    let daysHtml = '';
    // Empty prefix cells
    for (let i = 0; i < firstDayIndex; i++) {
      daysHtml += `<div class="cal-day"></div>`;
    }

    // Days numbers
    for (let day = 1; day <= totalDays; day++) {
      const isToday = day === currentDate;
      daysHtml += `
        <div class="cal-day ${isToday ? 'active' : ''}">
          ${day}
        </div>
      `;
    }

    return `
      <div class="widget-wrapper" style="flex: 1;">
        <div class="glass-card calendar-card" id="widget-${widgetData.id}">
          <div class="calendar-header">${monthName}</div>
          <div class="calendar-weekdays">
            <div>S</div><div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div>
          </div>
          <div class="calendar-grid">
            ${daysHtml}
          </div>
        </div>
        <div class="widget-caption">Calendar</div>
      </div>
    `;
  }

  static attachEvents(widgetData) {
    // Events if any
  }
}
