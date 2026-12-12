import * as React from "react";
import { useTranslation } from "react-i18next";
import { format, addDays, startOfWeek } from "date-fns";
import { useNavigate } from "@tanstack/react-router";
import {
  Focus,
  Calendar,
  ArrowUp,
  ArrowDown,
  CalendarArrowUp,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  Archive,
  Repeat,
  Flag,
} from "lucide-react";
import type { Task, CreateTaskSeriesInput, TaskPriority } from "@open-sunsama/types";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  PriorityIcon,
  PRIORITY_LABELS,
} from "@/components/ui";
import {
  useUpdateTask,
  useDeleteTask,
  useCreateTask,
  useReorderTasks,
  useTasks,
} from "@/hooks/useTasks";
import { useAutoSchedule } from "@/hooks";
import { useSubtasks } from "@/hooks/useSubtasks";
import { useCreateTaskSeries } from "@/hooks/useTaskSeries";
import { formatShortcut, SHORTCUTS } from "@/hooks/useKeyboardShortcuts";
import { toast } from "@/hooks/use-toast";
import { RepeatConfigDialog } from "./repeat-config-popover";
import { cn } from "@/lib/utils";
import { getDateLocale } from "@/lib/date-locale";

const PRIORITIES: TaskPriority[] = ["P0", "P1", "P2", "P3"];

interface TaskContextMenuProps {
  task: Task;
  children: React.ReactNode;
  onEdit?: () => void;
  onFocus?: () => void;
}

export function TaskContextMenu({
  task,
  children,
  onEdit: _onEdit,
  onFocus: _onFocus,
}: TaskContextMenuProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const createTask = useCreateTask();
  const reorderTasks = useReorderTasks();
  const autoSchedule = useAutoSchedule();
  const createTaskSeries = useCreateTaskSeries();

  // State for repeat config dialog
  const [repeatDialogOpen, setRepeatDialogOpen] = React.useState(false);

  // Fetch tasks for the same date/backlog to support reordering
  const { data: tasksInSameList } = useTasks(
    task.scheduledDate
      ? { scheduledDate: task.scheduledDate }
      : { backlog: true }
  );

  // Fetch subtasks to check if the task has any
  const { data: subtasks } = useSubtasks(task.id);
  const hasSubtasks = subtasks && subtasks.length > 0;

  const handleFocus = () => {
    // Navigate to focus mode for this task
    navigate({ to: "/app/focus/$taskId", params: { taskId: task.id } });
  };

  const handleAddToCalendar = async () => {
    const today = format(new Date(), "yyyy-MM-dd");
    const isToday = task.scheduledDate === today || !task.scheduledDate;
    let currentTime: string | undefined;
    if (isToday) {
      const now = new Date();
      currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    }
    await autoSchedule.mutateAsync({ taskId: task.id, currentTime });
  };

  const handleMoveToTop = async () => {
    if (!tasksInSameList || tasksInSameList.length === 0) return;

    // Get all incomplete tasks sorted by position
    const incompleteTasks = tasksInSameList
      .filter((t) => !t.completedAt)
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

    // Move current task to top
    const newOrder = [
      task.id,
      ...incompleteTasks.filter((t) => t.id !== task.id).map((t) => t.id),
    ];

    const dateKey = task.scheduledDate || "backlog";
    await reorderTasks.mutateAsync({ date: dateKey, taskIds: newOrder });

    toast({
      title: t("task.toast.movedToTop"),
      description: t("task.toast.movedToTopDescription", {
        title: task.title,
      }),
    });
  };

  const handleMoveToBottom = async () => {
    if (!tasksInSameList || tasksInSameList.length === 0) return;

    // Get all incomplete tasks sorted by position
    const incompleteTasks = tasksInSameList
      .filter((t) => !t.completedAt)
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

    // Move current task to bottom
    const newOrder = [
      ...incompleteTasks.filter((t) => t.id !== task.id).map((t) => t.id),
      task.id,
    ];

    const dateKey = task.scheduledDate || "backlog";
    await reorderTasks.mutateAsync({ date: dateKey, taskIds: newOrder });

    toast({
      title: t("task.toast.movedToBottom"),
      description: t("task.toast.movedToBottomDescription", {
        title: task.title,
      }),
    });
  };

  const handleDeferToNextWeek = async () => {
    // Calculate next Monday relative to the task's current scheduled date
    const referenceDate = task.scheduledDate
      ? new Date(task.scheduledDate + "T00:00:00")
      : new Date();
    const nextMonday = addDays(startOfWeek(referenceDate, { weekStartsOn: 1 }), 7);
    const nextMondayStr = format(nextMonday, "yyyy-MM-dd");

    await updateTask.mutateAsync({
      id: task.id,
      data: { scheduledDate: nextMondayStr },
    });

    toast({
      title: t("task.toast.deferred"),
      description: t("task.toast.deferredDescription", {
        title: task.title,
        date: format(nextMonday, "EEEE, MMM d", {
          locale: getDateLocale(),
        }),
      }),
    });
  };

  const handleDeferToBacklog = async () => {
    if (task.scheduledDate === null) return;

    await updateTask.mutateAsync({
      id: task.id,
      data: { scheduledDate: null },
    });

    toast({
      title: t("task.toast.deferred"),
      description: t("task.toast.deferredToBacklogDescription", {
        title: task.title,
      }),
    });
  };

  const handlePriorityChange = async (priority: TaskPriority) => {
    await updateTask.mutateAsync({
      id: task.id,
      data: { priority },
    });

    toast({
      title: t("task.toast.priorityUpdated"),
      description: t("task.toast.priorityUpdatedDescription", {
        title: task.title,
        priority: PRIORITY_LABELS[priority],
      }),
    });
  };

  const handleToggleHideSubtasks = async () => {
    const newHiddenState = !task.subtasksHidden;
    await updateTask.mutateAsync({
      id: task.id,
      data: { subtasksHidden: newHiddenState },
    });
    toast({
      title: newHiddenState
        ? t("task.toast.subtasksHidden")
        : t("task.toast.subtasksShown"),
    });
  };

  const handleDuplicate = async () => {
    await createTask.mutateAsync({
      title: task.title,
      notes: task.notes ?? undefined,
      priority: task.priority,
      scheduledDate: task.scheduledDate ?? undefined,
      estimatedMins: task.estimatedMins ?? undefined,
    });

    toast({
      title: t("task.toast.duplicated"),
      description: t("task.toast.duplicatedDescription", {
        title: task.title,
      }),
    });
  };

  const handleRepeatSave = async (config: CreateTaskSeriesInput) => {
    // Attach this existing task as the first instance instead of spawning a duplicate
    await createTaskSeries.mutateAsync({
      ...config,
      title: task.title,
      notes: task.notes ?? undefined,
      priority: task.priority,
      estimatedMins: task.estimatedMins ?? undefined,
      startDate: task.scheduledDate ?? config.startDate,
      sourceTaskId: task.id,
    });
  };

  const handleDelete = async () => {
    const deletedTask = task;

    await deleteTask.mutateAsync(task.id);

    toast({
      title: t("task.toast.removed"),
      description: t("task.toast.removedDescription", {
        title: deletedTask.title,
      }),
      action: (
        <button
          className="text-primary hover:underline text-sm font-medium"
          onClick={async () => {
            toast({
              title: t("task.toast.cannotUndo"),
              description: t("task.toast.cannotUndoDescription"),
            });
          }}
        >
          {t("task.menu.undo")}
        </button>
      ),
    });
  };

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
        <ContextMenuContent className="w-56">
          {/* Focus */}
          <ContextMenuItem onClick={handleFocus}>
            <Focus className="mr-2 h-4 w-4" />
            {t("task.menu.focus")}
            <ContextMenuShortcut>
              {SHORTCUTS.focus && formatShortcut(SHORTCUTS.focus)}
            </ContextMenuShortcut>
          </ContextMenuItem>

          {/* Add to calendar */}
          <ContextMenuItem onClick={handleAddToCalendar}>
            <Calendar className="mr-2 h-4 w-4" />
            {t("task.menu.addToCalendar")}
            <ContextMenuShortcut>
              {SHORTCUTS.addToCalendar &&
                formatShortcut(SHORTCUTS.addToCalendar)}
            </ContextMenuShortcut>
          </ContextMenuItem>

          <ContextMenuSeparator />

          {/* Move to top */}
          <ContextMenuItem onClick={handleMoveToTop}>
            <ArrowUp className="mr-2 h-4 w-4" />
            {t("task.menu.moveToTop")}
            <ContextMenuShortcut>
              {SHORTCUTS.moveToTop && formatShortcut(SHORTCUTS.moveToTop)}
            </ContextMenuShortcut>
          </ContextMenuItem>

          {/* Move to bottom */}
          <ContextMenuItem onClick={handleMoveToBottom}>
            <ArrowDown className="mr-2 h-4 w-4" />
            {t("task.menu.moveToBottom")}
            <ContextMenuShortcut>
              {SHORTCUTS.moveToBottom && formatShortcut(SHORTCUTS.moveToBottom)}
            </ContextMenuShortcut>
          </ContextMenuItem>

          <ContextMenuSeparator />

          {/* Defer to next week */}
          <ContextMenuItem onClick={handleDeferToNextWeek}>
            <CalendarArrowUp className="mr-2 h-4 w-4" />
            {t("task.menu.deferToNextWeek")}
            <ContextMenuShortcut>
              {SHORTCUTS.deferToNextWeek &&
                formatShortcut(SHORTCUTS.deferToNextWeek)}
            </ContextMenuShortcut>
          </ContextMenuItem>

          <ContextMenuItem onClick={handleDeferToBacklog}>
            <Archive className="mr-2 h-4 w-4" />
            {t("task.menu.deferToBacklog")}
            <ContextMenuShortcut>
              {SHORTCUTS.moveToBacklog &&
                formatShortcut(SHORTCUTS.moveToBacklog)}
            </ContextMenuShortcut>
          </ContextMenuItem>

          <ContextMenuSeparator />

          {/* Priority */}
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <Flag className="mr-2 h-4 w-4" />
              {t("task.menu.priority")}
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              {PRIORITIES.map((priority) => (
                <ContextMenuItem
                  key={priority}
                  onClick={() => handlePriorityChange(priority)}
                  className={cn(
                    "gap-2",
                    task.priority === priority && "bg-accent"
                  )}
                >
                  <PriorityIcon priority={priority} />
                  <span>{PRIORITY_LABELS[priority]}</span>
                </ContextMenuItem>
              ))}
            </ContextMenuSubContent>
          </ContextMenuSub>

          <ContextMenuSeparator />

          {/* Hide subtasks - only show if task has subtasks */}
          {hasSubtasks && (
            <ContextMenuItem onClick={handleToggleHideSubtasks}>
              {task.subtasksHidden ? (
                <Eye className="mr-2 h-4 w-4" />
              ) : (
                <EyeOff className="mr-2 h-4 w-4" />
              )}
              {task.subtasksHidden
                ? t("task.menu.showSubtasks")
                : t("task.menu.hideSubtasks")}
              <ContextMenuShortcut>
                {SHORTCUTS.hideSubtasks &&
                  formatShortcut(SHORTCUTS.hideSubtasks)}
              </ContextMenuShortcut>
            </ContextMenuItem>
          )}

          {/* Duplicate */}
          <ContextMenuItem onClick={handleDuplicate}>
            <Copy className="mr-2 h-4 w-4" />
            {t("task.menu.duplicate")}
            <ContextMenuShortcut>
              {SHORTCUTS.duplicate && formatShortcut(SHORTCUTS.duplicate)}
            </ContextMenuShortcut>
          </ContextMenuItem>

          {/* Repeat - only show if task is not already part of a series */}
          {!task.seriesId && (
            <ContextMenuItem onSelect={() => setRepeatDialogOpen(true)}>
              <Repeat className="mr-2 h-4 w-4" />
              {t("task.menu.repeat")}
            </ContextMenuItem>
          )}

          <ContextMenuSeparator />

          {/* Remove from tasks */}
          <ContextMenuItem
            onClick={handleDelete}
            className="text-destructive focus:text-destructive focus:bg-destructive/10"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            {t("task.menu.remove")}
            <ContextMenuShortcut>
              {SHORTCUTS.deleteTask && formatShortcut(SHORTCUTS.deleteTask)}
            </ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      {/* Repeat Config Dialog - rendered outside context menu */}
      {!task.seriesId && (
        <RepeatConfigDialog
          title={task.title}
          initialConfig={{
            notes: task.notes ?? undefined,
            priority: task.priority,
            estimatedMins: task.estimatedMins ?? undefined,
            startDate: task.scheduledDate ?? undefined,
          }}
          onSave={handleRepeatSave}
          open={repeatDialogOpen}
          onOpenChange={setRepeatDialogOpen}
        />
      )}
    </>
  );
}
