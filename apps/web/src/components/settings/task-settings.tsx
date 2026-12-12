import * as React from "react";
import { useTranslation } from "react-i18next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Separator,
  Skeleton,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { DEFAULT_PREFERENCES } from "@/lib/themes";
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from "@/hooks/useNotificationPreferences";
import type {
  HomeTabPreference,
  RolloverDestination,
  RolloverPosition,
  UserPreferences,
} from "@open-sunsama/types";

/** Rollover destination options */
const ROLLOVER_DESTINATION_OPTIONS = [
  { value: "next_day", labelKey: "settings.tasks.options.nextDay" },
  { value: "backlog", labelKey: "settings.tasks.options.backlog" },
] as const;

/** Rollover position options */
const ROLLOVER_POSITION_OPTIONS = [
  { value: "top", labelKey: "settings.tasks.options.top" },
  { value: "bottom", labelKey: "settings.tasks.options.bottom" },
] as const;

const HOME_TAB_OPTIONS: {
  value: HomeTabPreference;
  labelKey: string;
}[] = [
  { value: "board", labelKey: "settings.tasks.options.board" },
  { value: "tasks", labelKey: "settings.tasks.options.tasks" },
  { value: "calendar", labelKey: "settings.tasks.options.calendar" },
];

/**
 * Task settings component for managing task behavior preferences
 */
export function TaskSettings() {
  const { t } = useTranslation();
  const { user, updateUser } = useAuth();
  const { data: preferences, isLoading, error } = useNotificationPreferences();
  const updatePreferences = useUpdateNotificationPreferences();
  const [isSavingHomeTab, setIsSavingHomeTab] = React.useState(false);

  const handleRolloverDestinationChange = async (value: string) => {
    try {
      await updatePreferences.mutateAsync({ rolloverDestination: value as RolloverDestination });
      const labelKey = ROLLOVER_DESTINATION_OPTIONS.find(
        (o) => o.value === value
      )?.labelKey;
      const label = labelKey ? t(labelKey) : value;
      toast({
        title: t("settings.tasks.toasts.destinationUpdatedTitle"),
        description: t("settings.tasks.toasts.destinationUpdatedDescription", {
          label,
        }),
      });
    } catch {
      // Error toast is handled by the mutation's onError callback
    }
  };

  const handleRolloverPositionChange = async (value: string) => {
    try {
      await updatePreferences.mutateAsync({ rolloverPosition: value as RolloverPosition });
      const labelKey = ROLLOVER_POSITION_OPTIONS.find(
        (o) => o.value === value
      )?.labelKey;
      const label = labelKey ? t(labelKey) : value;
      toast({
        title: t("settings.tasks.toasts.positionUpdatedTitle"),
        description: t("settings.tasks.toasts.positionUpdatedDescription", {
          position: label,
        }),
      });
    } catch {
      // Error toast is handled by the mutation's onError callback
    }
  };

  const handleHomeTabChange = (value: string) => {
    const nextHomeTab = value as HomeTabPreference;
    const mergedPreferences: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      ...(user?.preferences ?? {}),
      homeTab: nextHomeTab,
    };

    setIsSavingHomeTab(true);
    void updateUser({ preferences: mergedPreferences })
      .then(() => {
        const selectedOption = HOME_TAB_OPTIONS.find(
          (option) => option.value === nextHomeTab
        );
        toast({
          title: t("settings.tasks.toasts.homeTabUpdatedTitle"),
          description: t("settings.tasks.toasts.homeTabUpdatedDescription", {
            label: selectedOption
              ? t(selectedOption.labelKey)
              : nextHomeTab,
          }),
        });
      })
      .finally(() => {
        setIsSavingHomeTab(false);
      });
  };

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.tasks.title")}</CardTitle>
          <CardDescription>{t("settings.tasks.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <p className="text-destructive text-[13px]">
              {t("settings.tasks.loadFailed")}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {error instanceof Error
                ? error.message
                : t("settings.tasks.unknownError")}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.tasks.homeTab.title")}</CardTitle>
          <CardDescription>
            {t("settings.tasks.homeTab.description")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium">
                {t("settings.tasks.homeTab.defaultView")}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("settings.tasks.homeTab.syncHint")}
              </p>
            </div>
            <Select
              value={user?.preferences?.homeTab ?? "board"}
              onValueChange={handleHomeTabChange}
              disabled={isSavingHomeTab}
            >
              <SelectTrigger className="w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {HOME_TAB_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {t(option.labelKey)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("settings.tasks.rollover.title")}</CardTitle>
          <CardDescription>
            {t("settings.tasks.rollover.description")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium">
                  {t("settings.tasks.rollover.destination")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("settings.tasks.rollover.destinationHint")}
                </p>
              </div>
              {isLoading ? (
                <Skeleton className="h-8 w-28" />
              ) : (
                <Select
                  value={preferences?.rolloverDestination ?? "backlog"}
                  onValueChange={handleRolloverDestinationChange}
                  disabled={updatePreferences.isPending}
                >
                  <SelectTrigger className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLLOVER_DESTINATION_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {t(option.labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium">
                  {t("settings.tasks.rollover.position")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("settings.tasks.rollover.positionHint")}
                </p>
              </div>
              {isLoading ? (
                <Skeleton className="h-8 w-28" />
              ) : (
                <Select
                  value={preferences?.rolloverPosition ?? "top"}
                  onValueChange={handleRolloverPositionChange}
                  disabled={updatePreferences.isPending}
                >
                  <SelectTrigger className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLLOVER_POSITION_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {t(option.labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default TaskSettings;
