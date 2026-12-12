import * as React from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Separator,
  Switch,
  Skeleton,
} from "@/components/ui";
import { toast } from "@/hooks/use-toast";
import { TaskReminderDialog, EmailNotificationsDialog } from "@/components/settings";
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
  requestNotificationPermission,
  getNotificationPermissionStatus,
} from "@/hooks/useNotificationPreferences";
import { getAutoLaunch, isDesktop, setAutoLaunch } from "@/lib/desktop";

/** Get task reminders status text */
function getTaskReminderStatus(
  preferences: { taskRemindersEnabled: boolean; reminderTiming: number } | undefined,
  t: TFunction
) {
  if (!preferences) return "";
  if (!preferences.taskRemindersEnabled)
    return t("settings.notifications.status.disabled");
  const timing = preferences.reminderTiming;
  if (timing === 60) return t("settings.notifications.status.oneHourBefore");
  if (timing === 120) return t("settings.notifications.status.twoHoursBefore");
  return t("settings.notifications.status.minutesBefore", { count: timing });
}

/** Get email status text */
function getEmailStatus(
  preferences: { emailNotificationsEnabled: boolean; dailySummaryEnabled: boolean } | undefined,
  t: TFunction
) {
  if (!preferences) return "";
  if (!preferences.emailNotificationsEnabled)
    return t("settings.notifications.status.disabled");
  if (preferences.dailySummaryEnabled)
    return t("settings.notifications.status.dailySummary");
  return t("settings.notifications.status.enabled");
}

/**
 * Notification settings component for managing notification preferences
 */
export function NotificationSettings() {
  const { t } = useTranslation();
  const { data: preferences, isLoading, error } = useNotificationPreferences();
  const updatePreferences = useUpdateNotificationPreferences();
  const [taskReminderDialogOpen, setTaskReminderDialogOpen] = React.useState(false);
  const [emailDialogOpen, setEmailDialogOpen] = React.useState(false);
  const [pushLoading, setPushLoading] = React.useState(false);
  const [autoLaunch, setAutoLaunchState] = React.useState<boolean | null>(null);
  const [autoLaunchLoading, setAutoLaunchLoading] = React.useState(false);
  const permissionStatus = React.useMemo(() => getNotificationPermissionStatus(), []);

  React.useEffect(() => {
    if (!isDesktop()) return;
    void getAutoLaunch().then(setAutoLaunchState);
  }, []);

  const handleTaskReminderSave = async (taskRemindersEnabled: boolean, reminderTiming: number) => {
    await updatePreferences.mutateAsync({ taskRemindersEnabled, reminderTiming });
    toast({
      title: t("settings.notifications.toasts.taskRemindersUpdatedTitle"),
      description: t(
        "settings.notifications.toasts.taskRemindersUpdatedDescription"
      ),
    });
  };

  const handleEmailSave = async (emailNotificationsEnabled: boolean, dailySummaryEnabled: boolean) => {
    await updatePreferences.mutateAsync({ emailNotificationsEnabled, dailySummaryEnabled });
    toast({
      title: t("settings.notifications.toasts.emailUpdatedTitle"),
      description: t("settings.notifications.toasts.emailUpdatedDescription"),
    });
  };

  const handlePushToggle = async () => {
    if (!permissionStatus.supported) {
      toast({
        variant: "destructive",
        title: t("settings.notifications.toasts.notSupportedTitle"),
        description: t(
          "settings.notifications.toasts.notSupportedDescription"
        ),
      });
      return;
    }
    const currentEnabled = preferences?.pushNotificationsEnabled ?? false;
    setPushLoading(true);
    try {
      if (!currentEnabled) {
        const permission = await requestNotificationPermission();
        if (permission === "granted") {
          await updatePreferences.mutateAsync({ pushNotificationsEnabled: true });
          toast({
            title: t("settings.notifications.toasts.browserEnabledTitle"),
            description: t(
              "settings.notifications.toasts.browserEnabledDescription"
            ),
          });
        } else if (permission === "denied") {
          toast({
            variant: "destructive",
            title: t("settings.notifications.toasts.permissionDeniedTitle"),
            description: t(
              "settings.notifications.toasts.permissionDeniedDescription"
            ),
          });
        }
      } else {
        await updatePreferences.mutateAsync({ pushNotificationsEnabled: false });
        toast({
          title: t("settings.notifications.toasts.browserDisabledTitle"),
          description: t(
            "settings.notifications.toasts.browserDisabledDescription"
          ),
        });
      }
    } finally {
      setPushLoading(false);
    }
  };

  const handleAutoLaunchToggle = async (enabled: boolean) => {
    setAutoLaunchLoading(true);
    try {
      if (await setAutoLaunch(enabled)) {
        setAutoLaunchState(enabled);
        toast({
          title: enabled
            ? t("settings.notifications.toasts.launchEnabledTitle")
            : t("settings.notifications.toasts.launchDisabledTitle"),
          description: enabled
            ? t("settings.notifications.toasts.launchEnabledDescription")
            : t("settings.notifications.toasts.launchDisabledDescription"),
        });
      } else {
        toast({
          variant: "destructive",
          title: t("settings.notifications.toasts.launchFailedTitle"),
          description: t(
            "settings.notifications.toasts.launchFailedDescription"
          ),
        });
      }
    } finally {
      setAutoLaunchLoading(false);
    }
  };

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.notifications.title")}</CardTitle>
          <CardDescription>
            {t("settings.notifications.description")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <p className="text-destructive text-[13px]">
              {t("settings.notifications.loadFailed")}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {error instanceof Error
                ? error.message
                : t("settings.notifications.unknownError")}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.notifications.title")}</CardTitle>
          <CardDescription>
            {t("settings.notifications.description")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {/* Task Reminders */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium">
                  {t("settings.notifications.taskReminders.title")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("settings.notifications.taskReminders.description")}
                </p>
                {isLoading ? (
                  <Skeleton className="h-3 w-20 mt-1" />
                ) : (
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {t("settings.notifications.statusLabel", {
                      status: getTaskReminderStatus(preferences, t),
                    })}
                  </p>
                )}
              </div>
              <Button variant="outline" size="sm" onClick={() => setTaskReminderDialogOpen(true)} disabled={isLoading}>
                {t("settings.notifications.configure")}
              </Button>
            </div>
            <Separator />
            {/* Email Notifications */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium">
                  {t("settings.notifications.email.title")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("settings.notifications.email.description")}
                </p>
                {isLoading ? (
                  <Skeleton className="h-3 w-16 mt-1" />
                ) : (
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {t("settings.notifications.statusLabel", {
                      status: getEmailStatus(preferences, t),
                    })}
                  </p>
                )}
              </div>
              <Button variant="outline" size="sm" onClick={() => setEmailDialogOpen(true)} disabled={isLoading}>
                {t("settings.notifications.configure")}
              </Button>
            </div>
            <Separator />
            {/* Browser Notifications */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium">
                  {t("settings.notifications.browser.title")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("settings.notifications.browser.description")}
                </p>
                {!permissionStatus.supported && (
                  <p className="text-[10px] text-yellow-600 dark:text-yellow-500 mt-0.5">
                    {t("settings.notifications.browser.unsupportedHint")}
                  </p>
                )}
                {permissionStatus.supported && permissionStatus.permission === "denied" && (
                  <p className="text-[10px] text-yellow-600 dark:text-yellow-500 mt-0.5">
                    {t("settings.notifications.browser.blockedHint")}
                  </p>
                )}
              </div>
              {isLoading ? (
                <Skeleton className="h-5 w-9" />
              ) : (
                <Switch
                  checked={preferences?.pushNotificationsEnabled ?? false}
                  onCheckedChange={handlePushToggle}
                  disabled={pushLoading || !permissionStatus.supported || permissionStatus.permission === "denied"}
                />
              )}
            </div>
            {isDesktop() && (
              <>
                <Separator />
                {/* Launch at login */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium">
                      {t("settings.notifications.launchAtLogin")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t("settings.notifications.launchAtLoginDescription")}
                    </p>
                  </div>
                  {autoLaunch === null ? (
                    <Skeleton className="h-5 w-9" />
                  ) : (
                    <Switch
                      checked={autoLaunch}
                      onCheckedChange={handleAutoLaunchToggle}
                      disabled={autoLaunchLoading}
                    />
                  )}
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
      <TaskReminderDialog
        open={taskReminderDialogOpen}
        onOpenChange={setTaskReminderDialogOpen}
        taskRemindersEnabled={preferences?.taskRemindersEnabled ?? true}
        reminderTiming={preferences?.reminderTiming ?? 15}
        onSave={handleTaskReminderSave}
        isLoading={isLoading}
      />
      <EmailNotificationsDialog
        open={emailDialogOpen}
        onOpenChange={setEmailDialogOpen}
        emailNotificationsEnabled={preferences?.emailNotificationsEnabled ?? false}
        dailySummaryEnabled={preferences?.dailySummaryEnabled ?? false}
        onSave={handleEmailSave}
        isLoading={isLoading}
      />
    </>
  );
}

export default NotificationSettings;
