import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  TimeBlock,
  CreateTimeBlockInput,
  UpdateTimeBlockInput,
  QuickScheduleInput,
  AutoScheduleInput,
} from "@open-sunsama/types";
import { getApi } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import { timeBlockKeys } from "@/lib/query-keys";
import { trackGoal } from "@/lib/analytics";
import i18n from "@/i18n";

/**
 * Create a new time block
 */
export function useCreateTimeBlock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTimeBlockInput): Promise<TimeBlock> => {
      const api = getApi();
      return await api.timeBlocks.create(data);
    },
    onSuccess: (newTimeBlock) => {
      trackGoal("create_time_block");
      // Invalidate and refetch time block lists
      queryClient.invalidateQueries({ queryKey: timeBlockKeys.lists() });

      // Add the new time block to the cache
      queryClient.setQueryData(
        timeBlockKeys.detail(newTimeBlock.id),
        newTimeBlock
      );

      toast({
        title: i18n.t("timeBlock.created"),
        description: i18n.t("timeBlock.createdDescription", {
          title: newTimeBlock.title,
        }),
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: i18n.t("timeBlock.createFailed"),
        description:
          error instanceof Error ? error.message : i18n.t("timeBlock.unknownError"),
      });
    },
  });
}

/**
 * Update an existing time block
 */
export function useUpdateTimeBlock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateTimeBlockInput;
    }): Promise<TimeBlock> => {
      const api = getApi();
      return await api.timeBlocks.update(id, data);
    },
    onSuccess: (updatedTimeBlock) => {
      // Update the time block in cache
      queryClient.setQueryData(
        timeBlockKeys.detail(updatedTimeBlock.id),
        updatedTimeBlock
      );

      // Invalidate lists to ensure consistency
      queryClient.invalidateQueries({ queryKey: timeBlockKeys.lists() });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: i18n.t("timeBlock.updateFailed"),
        description:
          error instanceof Error ? error.message : i18n.t("timeBlock.unknownError"),
      });
    },
  });
}

/**
 * Delete a time block
 */
export function useDeleteTimeBlock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<string> => {
      const api = getApi();
      await api.timeBlocks.delete(id);
      return id;
    },
    onSuccess: (deletedId) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: timeBlockKeys.detail(deletedId) });

      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: timeBlockKeys.lists() });

      toast({
        title: i18n.t("timeBlock.deleted"),
        description: i18n.t("timeBlock.deletedDescription"),
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: i18n.t("timeBlock.deleteFailed"),
        description:
          error instanceof Error ? error.message : i18n.t("timeBlock.unknownError"),
      });
    },
  });
}

/**
 * Quick schedule - create a time block from a task
 */
export function useQuickSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: QuickScheduleInput): Promise<TimeBlock> => {
      const api = getApi();
      return await api.timeBlocks.quickSchedule(data);
    },
    onSuccess: (newTimeBlock) => {
      trackGoal("create_time_block");
      queryClient.invalidateQueries({ queryKey: timeBlockKeys.lists() });
      queryClient.setQueryData(
        timeBlockKeys.detail(newTimeBlock.id),
        newTimeBlock
      );

      toast({
        title: i18n.t("timeBlock.scheduled"),
        description: i18n.t("timeBlock.scheduledDescription", {
          title: newTimeBlock.title,
        }),
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: i18n.t("timeBlock.scheduleFailed"),
        description:
          error instanceof Error ? error.message : i18n.t("timeBlock.unknownError"),
      });
    },
  });
}

/**
 * Auto schedule - create a time block from a task at the next available slot
 * The API automatically finds the best time within working hours (9 AM - 6 PM)
 */
export function useAutoSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: AutoScheduleInput): Promise<TimeBlock> => {
      const api = getApi();
      return await api.timeBlocks.autoSchedule(data);
    },
    onSuccess: (newTimeBlock) => {
      trackGoal("create_time_block");
      queryClient.invalidateQueries({ queryKey: timeBlockKeys.lists() });
      queryClient.setQueryData(
        timeBlockKeys.detail(newTimeBlock.id),
        newTimeBlock
      );

      toast({
        title: i18n.t("timeBlock.scheduled"),
        description: i18n.t("timeBlock.scheduledDescription", {
          title: newTimeBlock.title,
        }),
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: i18n.t("timeBlock.scheduleFailed"),
        description:
          error instanceof Error ? error.message : i18n.t("timeBlock.unknownError"),
      });
    },
  });
}

// Timer-related mutations are owned by ./useTimeBlockTimer and are
// re-exported from ./useTimeBlocks (the public barrel for this domain).
// We deliberately do NOT re-export them from here — useTimeBlockTimer
// imports useUpdateTimeBlock from this file, and re-exporting through
// here would create a chunk-level cycle.
