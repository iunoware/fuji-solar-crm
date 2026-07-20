"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

export interface NotificationCounts {
  conversationUnread: number;
  [key: string]: number;
}

interface NotificationContextType {
  counts: NotificationCounts;
  refreshCounts: () => Promise<void>;
}

const defaultCounts: NotificationCounts = {
  conversationUnread: 0,
};

const NotificationContext = createContext<NotificationContextType>({
  counts: defaultCounts,
  refreshCounts: async () => {},
});

export const useNotifications = () => useContext(NotificationContext);

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [counts, setCounts] = useState<NotificationCounts>(defaultCounts);
  const isMountedRef = useRef(true);

  const fetchCounts = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications/counts", {
        cache: "no-store",
      });

      // Stop processing if unauthorized (logged out)
      if (res.status === 401 || res.status === 403) {
        return;
      }

      if (!res.ok) return;

      const data = await res.json();
      if (data && typeof data === "object" && isMountedRef.current) {
        setCounts((prev) => ({
          ...prev,
          ...data,
        }));
      }
    } catch {
      // Silently swallow network errors to prevent UI disruptions
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      fetchCounts();
      if (!intervalId) {
        intervalId = setInterval(fetchCounts, 12000); // 12 seconds lightweight polling
      }
    };

    const stopPolling = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    if (
      typeof document !== "undefined" &&
      document.visibilityState === "visible"
    ) {
      startPolling();
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        startPolling();
      } else {
        stopPolling();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMountedRef.current = false;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      stopPolling();
    };
  }, [fetchCounts]);

  return (
    <NotificationContext.Provider
      value={{ counts, refreshCounts: fetchCounts }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
