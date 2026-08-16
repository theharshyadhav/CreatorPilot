"use client";

import { create } from "zustand";
import { Mode } from "./types";
import { mockNotifications } from "./mock-data";
import { Notification } from "./types";

interface AppState {
  mode: Mode;
  setMode: (m: Mode) => void;

  commandOpen: boolean;
  setCommandOpen: (v: boolean) => void;

  sidebarCollapsed: boolean;
  toggleSidebar: () => void;

  notifications: Notification[];
  dismissNotification: (id: string) => void;

  isAutopilotRunning: boolean;
  toggleAutopilotRunning: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  mode: "copilot",
  setMode: (m) => set({ mode: m, isAutopilotRunning: m === "autopilot" }),

  commandOpen: false,
  setCommandOpen: (v) => set({ commandOpen: v }),

  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  notifications: mockNotifications,
  dismissNotification: (id) =>
    set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),

  isAutopilotRunning: false,
  toggleAutopilotRunning: () => set((s) => ({ isAutopilotRunning: !s.isAutopilotRunning })),
}));
