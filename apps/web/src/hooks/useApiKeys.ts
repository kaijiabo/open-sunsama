import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  ApiKey,
  CreateApiKeyInput,
  CreateApiKeyResponse,
} from "@open-sunsama/types";
import { getApi } from "@/lib/api";
import i18n from "@/i18n";
import { toast } from "@/hooks/use-toast";

/**
 * Query key factory for API keys
 */
export const apiKeyKeys = {
  all: ["apiKeys"] as const,
  lists: () => [...apiKeyKeys.all, "list"] as const,
  detail: (id: string) => [...apiKeyKeys.all, "detail", id] as const,
};

/**
 * Fetch all API keys for the current user
 */
export function useApiKeys() {
  return useQuery({
    queryKey: apiKeyKeys.lists(),
    queryFn: async (): Promise<ApiKey[]> => {
      const api = getApi();
      return await api.apiKeys.list();
    },
  });
}

/**
 * Create a new API key
 */
export function useCreateApiKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateApiKeyInput): Promise<CreateApiKeyResponse> => {
      const api = getApi();
      return await api.apiKeys.create(data);
    },
    onSuccess: (response) => {
      // Invalidate and refetch API keys list
      queryClient.invalidateQueries({ queryKey: apiKeyKeys.lists() });

      toast({
        title: i18n.t("apiKeys.toasts.created"),
        description: i18n.t("apiKeys.toasts.createdDescription", {
          name: response.apiKey.name,
        }),
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: i18n.t("apiKeys.toasts.createFailed"),
        description:
          error instanceof Error ? error.message : i18n.t("apiKeys.unknownError"),
      });
    },
  });
}

/**
 * Revoke an API key
 */
export function useRevokeApiKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<string> => {
      const api = getApi();
      await api.apiKeys.revoke(id);
      return id;
    },
    onSuccess: () => {
      // Invalidate and refetch API keys list
      queryClient.invalidateQueries({ queryKey: apiKeyKeys.lists() });

      toast({
        title: i18n.t("apiKeys.toasts.revoked"),
        description: i18n.t("apiKeys.toasts.revokedDescription"),
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: i18n.t("apiKeys.toasts.revokeFailed"),
        description:
          error instanceof Error ? error.message : i18n.t("apiKeys.unknownError"),
      });
    },
  });
}

// Re-export types for convenience
export type { ApiKey, CreateApiKeyInput, CreateApiKeyResponse };
