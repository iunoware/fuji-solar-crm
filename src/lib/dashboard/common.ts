export const serialize = (data: any) => JSON.parse(JSON.stringify(data));

export function getTodayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function getMonthRange() {
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setMonth(end.getMonth() + 1);
  end.setDate(0);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function getDateRange(rangeStr: string, customStart?: string | null, customEnd?: string | null) {
  const end = new Date();
  const start = new Date();
  const lower = (rangeStr || "month").toLowerCase();
  
  if (lower === "custom" && customStart && customEnd) {
    const s = new Date(customStart);
    s.setHours(0, 0, 0, 0);
    const e = new Date(customEnd);
    e.setHours(23, 59, 59, 999);
    return { start: s, end: e };
  }
  
  if (lower === "today") {
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
  } else if (lower === "week") {
    start.setDate(end.getDate() - 7);
    start.setHours(0, 0, 0, 0);
  } else if (lower === "month") {
    start.setDate(end.getDate() - 30);
    start.setHours(0, 0, 0, 0);
  } else if (lower === "quarter") {
    start.setDate(end.getDate() - 90);
    start.setHours(0, 0, 0, 0);
  } else if (lower === "year") {
    start.setDate(end.getDate() - 365);
    start.setHours(0, 0, 0, 0);
  } else {
    // Default to last 30 days
    start.setDate(end.getDate() - 30);
    start.setHours(0, 0, 0, 0);
  }
  return { start, end };
}

export function getTrendIntervals(range: string, customStart?: string | null, customEnd?: string | null) {
  const intervals: Array<{ start: Date; end: Date; label: string }> = [];
  const now = new Date();

  const lower = (range || "month").toLowerCase();

  if (lower === "custom" && customStart && customEnd) {
    const s = new Date(customStart);
    s.setHours(0, 0, 0, 0);
    const e = new Date(customEnd);
    e.setHours(23, 59, 59, 999);
    
    const diffMs = e.getTime() - s.getTime();
    const diffDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    
    if (diffDays <= 2) {
      const totalSteps = 6;
      const stepMs = diffMs / totalSteps;
      for (let i = 0; i < totalSteps; i++) {
        const start = new Date(s.getTime() + i * stepMs);
        const end = new Date(s.getTime() + (i + 1) * stepMs);
        if (i === totalSteps - 1) end.setTime(e.getTime());
        const label = `${start.getHours()}:00`;
        intervals.push({ start, end, label });
      }
    } else if (diffDays <= 8) {
      for (let i = 0; i < diffDays; i++) {
        const start = new Date(s);
        start.setDate(s.getDate() + i);
        start.setHours(0, 0, 0, 0);
        const end = new Date(s);
        end.setDate(s.getDate() + i);
        end.setHours(23, 59, 59, 999);
        const label = start.toLocaleDateString("en-US", { weekday: "short" });
        intervals.push({ start, end, label });
      }
    } else {
      const totalSteps = 6;
      const stepMs = diffMs / totalSteps;
      for (let i = 0; i < totalSteps; i++) {
        const start = new Date(s.getTime() + i * stepMs);
        const end = new Date(s.getTime() + (i + 1) * stepMs);
        if (i === totalSteps - 1) end.setTime(e.getTime());
        const label = `${start.getDate()} ${start.toLocaleString("en-US", { month: "short" })}`;
        intervals.push({ start, end, label });
      }
    }
    return intervals;
  }

  if (lower === "today") {
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now);
      start.setHours(now.getHours() - (i + 1) * 4, 0, 0, 0);
      const end = new Date(now);
      end.setHours(now.getHours() - i * 4, 23, 59, 59, 999);
      const label = `${start.getHours()}:00`;
      intervals.push({ start, end, label });
    }
  } else if (lower === "week") {
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 6; i >= 0; i--) {
      const start = new Date(now);
      start.setDate(now.getDate() - i);
      start.setHours(0, 0, 0, 0);
      const end = new Date(now);
      end.setDate(now.getDate() - i);
      end.setHours(23, 59, 59, 999);
      const label = dayNames[start.getDay()];
      intervals.push({ start, end, label });
    }
  } else if (lower === "month") {
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now);
      start.setDate(now.getDate() - (i + 1) * 5);
      start.setHours(0, 0, 0, 0);
      const end = new Date(now);
      end.setDate(now.getDate() - i * 5);
      end.setHours(23, 59, 59, 999);
      const label = `${start.getDate()} ${start.toLocaleString("en-US", { month: "short" })}`;
      intervals.push({ start, end, label });
    }
  } else if (lower === "quarter") {
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now);
      start.setDate(now.getDate() - (i + 1) * 15);
      start.setHours(0, 0, 0, 0);
      const end = new Date(now);
      end.setDate(now.getDate() - i * 15);
      end.setHours(23, 59, 59, 999);
      const label = `${start.getDate()} ${start.toLocaleString("en-US", { month: "short" })}`;
      intervals.push({ start, end, label });
    }
  } else if (lower === "year") {
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now);
      start.setMonth(now.getMonth() - i);
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      const end = new Date(now);
      end.setMonth(now.getMonth() - i + 1);
      end.setDate(0);
      end.setHours(23, 59, 59, 999);
      const label = start.toLocaleString("en-US", { month: "short" });
      intervals.push({ start, end, label });
    }
  } else {
    return getTrendIntervals("month");
  }

  return intervals;
}
