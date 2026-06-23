export interface DateRange {
  from: Date;
  to: Date;
}

export function getPeriodRange(period: string, customRange?: { from: string; to: string }): DateRange {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  switch (period) {
    case "Today":
      return { from: startOfToday, to: endOfToday };

    case "Yesterday": {
      const from = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
      const to = new Date(endOfToday.getTime() - 24 * 60 * 60 * 1000);
      return { from, to };
    }

    case "This Week": {
      // Monday is start of week
      const day = startOfToday.getDay();
      const diff = startOfToday.getDate() - day + (day === 0 ? -6 : 1);
      const from = new Date(startOfToday.getTime());
      from.setDate(diff);
      from.setHours(0, 0, 0, 0);
      const to = endOfToday;
      return { from, to };
    }

    case "Last Week": {
      const day = startOfToday.getDay();
      const diff = startOfToday.getDate() - day + (day === 0 ? -6 : 1) - 7;
      const from = new Date(startOfToday.getTime());
      from.setDate(diff);
      from.setHours(0, 0, 0, 0);
      const to = new Date(from.getTime() + 6 * 24 * 60 * 60 * 1000);
      to.setHours(23, 59, 59, 999);
      return { from, to };
    }

    case "This Month": {
      const from = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      const to = endOfToday;
      return { from, to };
    }

    case "Last Month": {
      const from = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
      const to = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
      return { from, to };
    }

    case "This Quarter": {
      const currentQuarter = Math.floor(now.getMonth() / 3);
      const from = new Date(now.getFullYear(), currentQuarter * 3, 1, 0, 0, 0, 0);
      const to = endOfToday;
      return { from, to };
    }

    case "This Year": {
      const from = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
      const to = endOfToday;
      return { from, to };
    }

    case "Custom Range":
    case "Custom Date Range": {
      if (customRange && customRange.from && customRange.to) {
        const from = new Date(customRange.from);
        from.setHours(0, 0, 0, 0);
        const to = new Date(customRange.to);
        to.setHours(23, 59, 59, 999);
        return { from, to };
      }
      // Fallback
      const from = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      return { from, to: endOfToday };
    }

    default: {
      const from = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      return { from, to: endOfToday };
    }
  }
}

export function isDateInPeriod(date: Date, period: string, customRange?: { from: string; to: string }): boolean {
  const { from, to } = getPeriodRange(period, customRange);
  const time = date.getTime();
  return time >= from.getTime() && time <= to.getTime();
}
