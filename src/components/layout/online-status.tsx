"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);

  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getSnapshot() {
  return navigator.onLine;
}

function getServerSnapshot() {
  return true;
}

export function OnlineStatus() {
  const isOnline = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return (
    <span
      className={
        isOnline
          ? "rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700"
          : "rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700"
      }
      suppressHydrationWarning
    >
      {isOnline ? "Online" : "Offline"}
    </span>
  );
}
