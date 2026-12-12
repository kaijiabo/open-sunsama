import * as React from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Button,
  Input,
  Label,
} from "@/components/ui";
import { cn } from "@/lib/utils";
import type { CreateApiKeyInput, ApiKeyScope } from "@open-sunsama/types";

interface FormData {
  name: string;
  expiresAt: string;
  scopes: {
    "tasks:read": boolean;
    "tasks:write": boolean;
    "time-blocks:read": boolean;
    "time-blocks:write": boolean;
    "calendar:read": boolean;
    "ideas:read": boolean;
    "ideas:write": boolean;
  };
}

const AVAILABLE_SCOPES = [
  {
    id: "tasks:read",
    labelKey: "apiKeys.scopes.tasksRead",
    descriptionKey: "apiKeys.scopes.tasksReadDescription",
  },
  {
    id: "tasks:write",
    labelKey: "apiKeys.scopes.tasksWrite",
    descriptionKey: "apiKeys.scopes.tasksWriteDescription",
  },
  {
    id: "time-blocks:read",
    labelKey: "apiKeys.scopes.timeBlocksRead",
    descriptionKey: "apiKeys.scopes.timeBlocksReadDescription",
  },
  {
    id: "time-blocks:write",
    labelKey: "apiKeys.scopes.timeBlocksWrite",
    descriptionKey: "apiKeys.scopes.timeBlocksWriteDescription",
  },
  {
    id: "calendar:read",
    labelKey: "apiKeys.scopes.calendarRead",
    descriptionKey: "apiKeys.scopes.calendarReadDescription",
  },
  {
    id: "ideas:read",
    labelKey: "apiKeys.scopes.ideasRead",
    descriptionKey: "apiKeys.scopes.ideasReadDescription",
  },
  {
    id: "ideas:write",
    labelKey: "apiKeys.scopes.ideasWrite",
    descriptionKey: "apiKeys.scopes.ideasWriteDescription",
  },
] as const;

interface ApiKeyFormProps {
  open: boolean;
  isLoading: boolean;
  onClose: () => void;
  onSubmit: (data: CreateApiKeyInput) => Promise<void>;
}

export function ApiKeyForm({
  open,
  isLoading,
  onClose,
  onSubmit,
}: ApiKeyFormProps) {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      name: "",
      expiresAt: "",
      scopes: {
        "tasks:read": true,
        "tasks:write": false,
        "time-blocks:read": true,
        "time-blocks:write": false,
        "calendar:read": false,
        "ideas:read": false,
        "ideas:write": false,
      },
    },
  });

  const watchedScopes = watch("scopes");

  const handleFormSubmit = async (data: FormData) => {
    const selectedScopes = Object.entries(data.scopes)
      .filter(([_, enabled]) => enabled)
      .map(([scope]) => scope);

    const input: CreateApiKeyInput = {
      name: data.name,
      scopes: selectedScopes as ApiKeyScope[],
      expiresAt: data.expiresAt || null,
    };

    await onSubmit(input);
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => reset(), 200);
  };

  const toggleScope = (scopeId: keyof FormData["scopes"]) => {
    setValue(`scopes.${scopeId}`, !watchedScopes[scopeId]);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("apiKeys.form.title")}</DialogTitle>
          <DialogDescription>
            {t("apiKeys.form.description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="space-y-4 py-4">
            {/* Name Input */}
            <div className="space-y-2">
              <Label htmlFor="name">{t("apiKeys.form.nameLabel")}</Label>
              <Input
                id="name"
                placeholder={t("apiKeys.form.namePlaceholder")}
                {...register("name", { required: t("apiKeys.form.nameRequired") })}
                disabled={isLoading}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
              <p className="text-xs text-muted-foreground">
                {t("apiKeys.form.nameHint")}
              </p>
            </div>

            {/* Expiration Date */}
            <div className="space-y-2">
              <Label htmlFor="expiresAt">{t("apiKeys.form.expirationLabel")}</Label>
              <Input
                id="expiresAt"
                type="date"
                {...register("expiresAt")}
                disabled={isLoading}
                min={new Date().toISOString().split("T")[0]}
              />
              <p className="text-xs text-muted-foreground">
                {t("apiKeys.form.expirationHint")}
              </p>
            </div>

            {/* Scopes */}
            <div className="space-y-2">
              <Label>{t("apiKeys.form.permissions")}</Label>
              <div className="grid gap-2">
                {AVAILABLE_SCOPES.map((scope) => (
                  <label
                    key={scope.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors",
                      watchedScopes[scope.id as keyof FormData["scopes"]]
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    )}
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300"
                      checked={watchedScopes[scope.id as keyof FormData["scopes"]]}
                      onChange={() => toggleScope(scope.id as keyof FormData["scopes"])}
                      disabled={isLoading}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{t(scope.labelKey)}</p>
                      <p className="text-xs text-muted-foreground">
                        {t(scope.descriptionKey)}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              {t("apiKeys.form.cancel")}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("apiKeys.form.submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
