import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  TaskSeriesWithMeta,
  CreateTaskSeriesInput,
  UpdateTaskSeriesInput,
  TaskSeriesFilterInput,
  CreateTaskSeriesResponse,
  Task,
} from "@open-sunsama/types";
import { getApiClient as getClient } from "@/lib/api";
import i18n from "@/i18n";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { taskKeys } from "./useTasks";

/**
 * API response types
 */
interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface PaginatedResponse<T> {
  success: boolean;
  data: T;
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Query key factory for task series
 */
export const taskSeriesKeys = {
  all: ["taskSeries"] as const,
  lists: () => [...taskSeriesKeys.all, "list"] as const,
  list: (filters: TaskSeriesFilterInput) =>
    [...taskSeriesKeys.lists(), filters] as const,
  details: () => [...taskSeriesKeys.all, "detail"] as const,
  detail: (id: string) => [...taskSeriesKeys.details(), id] as const,
  instances: (id: string) =>
    [...taskSeriesKeys.detail(id), "instances"] as const,
};

/**
 * Helper to get typed API methods
 */
function createApiClient() {
  const client = getClient();
  return {
    get: <T>(path: string) => client.get<T>(path),
    post: <T>(path: string, body?: unknown) => client.post<T>(path, body),
    patch: <T>(path: string, body?: unknown) => client.patch<T>(path, body),
    delete: <T>(path: string) => client.delete<T>(path),
  };
}

/**
 * Fetch all task series (routines)
 */
export function useTaskSeriesList(filters?: TaskSeriesFilterInput) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: taskSeriesKeys.list(filters ?? {}),
    queryFn: async () => {
      const client = createApiClient();
      const searchParams = new URLSearchParams();
      if (filters?.isActive !== undefined)
        searchParams.set("isActive", String(filters.isActive));
      if (filters?.recurrenceType)
        searchParams.set("recurrenceType", filters.recurrenceType);
      if (filters?.titleSearch)
        searchParams.set("titleSearch", filters.titleSearch);
      if (filters?.page) searchParams.set("page", String(filters.page));
      if (filters?.limit) searchParams.set("limit", String(filters.limit));

      const queryStr = searchParams.toString();
      const path = queryStr ? `task-series?${queryStr}` : "task-series";
      const response =
        await client.get<PaginatedResponse<TaskSeriesWithMeta[]>>(path);
      return response.data;
    },
    enabled: isAuthenticated,
  });
}

/**
 * Fetch a single task series by ID
 */
export function useTaskSeries(id: string | null) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: taskSeriesKeys.detail(id ?? ""),
    queryFn: async () => {
      if (!id) throw new Error("No series ID provided");
      const client = createApiClient();
      const response = await client.get<ApiResponse<TaskSeriesWithMeta>>(
        `task-series/${id}`
      );
      return response.data;
    },
    enabled: !!id && isAuthenticated,
  });
}

/**
 * Create a new task series (recurring task)
 */
export function useCreateTaskSeries() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      data: CreateTaskSeriesInput
    ): Promise<CreateTaskSeriesResponse> => {
      const client = createApiClient();
      const response = await client.post<ApiResponse<CreateTaskSeriesResponse>>(
        "task-series",
        data
      );
      return response.data;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: taskSeriesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      // The kanban range prefetch lives outside lists(); refresh it too.
      queryClient.invalidateQueries({ queryKey: taskKeys.rangeAll() });
      if (result.firstInstance?.id) {
        queryClient.invalidateQueries({
          queryKey: taskKeys.detail(result.firstInstance.id),
        });
      }

      toast({
        title: i18n.t("task.toast.recurringCreated"),
        description: i18n.t("task.toast.recurringCreatedDescription", {
          title: result.series.title,
          recurrence: result.series.recurrenceType,
        }),
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: i18n.t("task.error.createSeries"),
        description: error instanceof Error ? error.message : i18n.t("task.error.unknown"),
      });
    },
  });
}

/**
 * Update an existing task series
 */
export function useUpdateTaskSeries() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: string;
      input: UpdateTaskSeriesInput;
    }) => {
      const client = createApiClient();
      const response = await client.patch<ApiResponse<TaskSeriesWithMeta>>(
        `task-series/${id}`,
        input
      );
      return response.data;
    },
    onSuccess: (data, { id }) => {
      queryClient.setQueryData(taskSeriesKeys.detail(id), data);
      queryClient.invalidateQueries({ queryKey: taskSeriesKeys.lists() });

      toast({
        title: i18n.t("task.toast.recurringUpdated"),
        description: i18n.t("task.toast.recurringUpdatedDescription"),
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: i18n.t("task.error.updateSeries"),
        description: error instanceof Error ? error.message : i18n.t("task.error.unknown"),
      });
    },
  });
}

/**
 * Stop a task series (stop repeating)
 */
export function useStopTaskSeries() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const client = createApiClient();
      await client.post(`task-series/${id}/stop`);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: taskSeriesKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: taskSeriesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      // The kanban range prefetch lives outside lists(); refresh it too.
      queryClient.invalidateQueries({ queryKey: taskKeys.rangeAll() });

      toast({
        title: i18n.t("task.toast.recurringStopped"),
        description: i18n.t("task.toast.recurringStoppedDescription"),
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: i18n.t("task.error.stopSeries"),
        description: error instanceof Error ? error.message : i18n.t("task.error.unknown"),
      });
    },
  });
}

/**
 * Delete all incomplete instances and stop the series
 */
export function useDeleteTaskSeriesInstances() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const client = createApiClient();
      const response = await client.post<ApiResponse<{ deletedCount: number }>>(
        `task-series/${id}/delete-instances`
      );
      return response.data;
    },
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: taskSeriesKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: taskSeriesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      // The kanban range prefetch lives outside lists(); refresh it too.
      queryClient.invalidateQueries({ queryKey: taskKeys.rangeAll() });

      toast({
        title: i18n.t("task.toast.seriesDeleted"),
        description: i18n.t("task.toast.seriesDeletedDescription", { count: data.deletedCount }),
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: i18n.t("task.error.deleteSeriesInstances"),
        description: error instanceof Error ? error.message : i18n.t("task.error.unknown"),
      });
    },
  });
}

/**
 * Update all incomplete instances to match the series template
 */
export function useSyncTaskSeriesInstances() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const client = createApiClient();
      const response = await client.post<ApiResponse<{ updatedCount: number }>>(
        `task-series/${id}/sync-instances`
      );
      return response.data;
    },
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: taskSeriesKeys.instances(id) });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      // The kanban range prefetch lives outside lists(); refresh it too.
      queryClient.invalidateQueries({ queryKey: taskKeys.rangeAll() });

      toast({
        title: i18n.t("task.toast.seriesUpdated"),
        description: i18n.t("task.toast.seriesUpdatedDescription", { count: data.updatedCount }),
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: i18n.t("task.error.syncSeriesInstances"),
        description: error instanceof Error ? error.message : i18n.t("task.error.unknown"),
      });
    },
  });
}

/**
 * Fetch task instances for a series
 */
export function useTaskSeriesInstances(
  id: string | null,
  filters?: { page?: number; limit?: number; completed?: boolean }
) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: [...taskSeriesKeys.instances(id ?? ""), filters ?? {}],
    queryFn: async () => {
      if (!id) throw new Error("No series ID provided");
      const client = createApiClient();

      const searchParams = new URLSearchParams();
      if (filters?.page) searchParams.set("page", String(filters.page));
      if (filters?.limit) searchParams.set("limit", String(filters.limit));
      if (filters?.completed !== undefined)
        searchParams.set("completed", String(filters.completed));

      const queryStr = searchParams.toString();
      const path = queryStr
        ? `task-series/${id}/instances?${queryStr}`
        : `task-series/${id}/instances`;
      const response = await client.get<PaginatedResponse<Task[]>>(path);
      return response.data;
    },
    enabled: !!id && isAuthenticated,
  });
}
