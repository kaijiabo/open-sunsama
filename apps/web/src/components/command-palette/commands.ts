import type { Task } from "@open-sunsama/types";
import type { CurrentView } from "@/lib/route-utils";
import type { ThemeMode } from "@/lib/themes";
import i18n from "@/i18n";

export interface Command {
  id: string;
  titleKey: string;
  shortcut?: string; // Display string like "⌘K"
  category: "navigation" | "actions" | "settings";
  keywords: string[]; // For fuzzy search matching
  icon: string; // Lucide icon name
  action: (ctx: CommandContext) => void;
  requiresHoveredTask?: boolean; // Only show when task is hovered
  showInViews?: CurrentView[]; // View-specific commands
  priority?: number; // Lower = more prominent (0-100, default 50)
}

// Navigate function type from TanStack Router
type NavigateFn = (options: { to: string; search?: Record<string, string> }) => void;

export interface CommandContext {
  // Navigation & UI
  navigate: NavigateFn;
  setThemeMode: (mode: ThemeMode) => void;
  currentThemeMode: ThemeMode;
  openAddTask: () => void;
  openShortcuts: () => void;
  openImportTask: () => void;
  closeSearch: () => void;

  // Context awareness
  hoveredTask: Task | null;
  currentView: CurrentView;

  // Task actions
  completeTask: (id: string) => void;
  deleteTask: (id: string) => void;
  duplicateTask: (task: Task) => void;
  deferTask: (id: string, date: string | null) => void;
  scheduleTask: (id: string) => void;
}

export const COMMANDS: Command[] = [
  // Actions (most useful first)
  {
    id: "add-task",
    titleKey: "commandPalette.items.addTask",
    shortcut: "A",
    category: "actions",
    keywords: ["add", "create", "new", "task"],
    icon: "Plus",
    priority: 1,
    action: (ctx) => {
      ctx.closeSearch();
      ctx.openAddTask();
    },
  },
  {
    id: "shortcuts",
    titleKey: "commandPalette.items.shortcuts",
    shortcut: "?",
    category: "actions",
    keywords: ["shortcuts", "keyboard", "help", "keys", "hotkeys"],
    icon: "Keyboard",
    priority: 2,
    action: (ctx) => {
      ctx.closeSearch();
      ctx.openShortcuts();
    },
  },

  {
    id: "import-task",
    titleKey: "commandPalette.items.importTask",
    category: "actions",
    keywords: ["import", "link", "paste", "todoist", "integration", "source"],
    icon: "Download",
    priority: 3,
    action: (ctx) => {
      ctx.closeSearch();
      ctx.openImportTask();
    },
  },

  // Navigation
  {
    id: "tasks",
    titleKey: "commandPalette.items.tasks",
    category: "navigation",
    keywords: ["tasks", "board", "kanban", "home", "today"],
    icon: "CheckSquare",
    priority: 10,
    action: (ctx) => {
      ctx.navigate({ to: "/app" });
      ctx.closeSearch();
    },
  },
  {
    id: "calendar",
    titleKey: "commandPalette.items.calendar",
    category: "navigation",
    keywords: ["calendar", "timeline", "schedule", "time", "blocks"],
    icon: "Calendar",
    priority: 11,
    action: (ctx) => {
      ctx.navigate({ to: "/app/calendar" });
      ctx.closeSearch();
    },
  },
  {
    id: "tasks-list",
    titleKey: "commandPalette.items.allTasks",
    category: "navigation",
    keywords: ["all", "tasks", "list", "view", "manage"],
    icon: "List",
    priority: 12,
    action: (ctx) => {
      ctx.navigate({ to: "/app/tasks" });
      ctx.closeSearch();
    },
  },
  {
    id: "settings",
    titleKey: "commandPalette.items.settings",
    category: "navigation",
    keywords: ["settings", "preferences", "config", "account"],
    icon: "Settings",
    priority: 20,
    action: (ctx) => {
      ctx.navigate({ to: "/app/settings" });
      ctx.closeSearch();
    },
  },

  // Theme (lower priority, revealed by search)
  {
    id: "theme-light",
    titleKey: "commandPalette.items.lightMode",
    category: "settings",
    keywords: ["theme", "light", "mode", "appearance", "bright"],
    icon: "Sun",
    priority: 30,
    action: (ctx) => {
      ctx.setThemeMode("light");
      ctx.closeSearch();
    },
  },
  {
    id: "theme-dark",
    titleKey: "commandPalette.items.darkMode",
    category: "settings",
    keywords: ["theme", "dark", "mode", "appearance", "night"],
    icon: "Moon",
    priority: 31,
    action: (ctx) => {
      ctx.setThemeMode("dark");
      ctx.closeSearch();
    },
  },
  {
    id: "theme-system",
    titleKey: "commandPalette.items.systemTheme",
    category: "settings",
    keywords: ["theme", "system", "auto", "mode"],
    icon: "Monitor",
    priority: 32,
    action: (ctx) => {
      ctx.setThemeMode("system");
      ctx.closeSearch();
    },
  },
];

// Fuzzy filter commands based on query
export function filterCommands(commands: Command[], query: string): Command[] {
  if (!query.trim()) return commands;
  const lowerQuery = query.toLowerCase();
  return commands.filter(
    (cmd) =>
      i18n.t(cmd.titleKey).toLowerCase().includes(lowerQuery) ||
      cmd.keywords.some((k) => k.includes(lowerQuery))
  );
}
