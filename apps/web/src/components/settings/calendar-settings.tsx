import * as React from "react";
import { useTranslation } from "react-i18next";
import { Clock, Loader2, Plus } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Label,
} from "@/components/ui";
import { useAuth } from "@/hooks/useAuth";
import { formatHourLabel } from "@/lib/time-format";
import { toast } from "@/hooks/use-toast";
import {
  useCalendarAccounts,
  useCalendars,
  useDisconnectAccount,
  useSyncAccount,
  useUpdateCalendar,
  useInitiateOAuth,
  type Calendar,
} from "@/hooks/useCalendars";
import { ICloudConnectDialog } from "./icloud-connect-dialog";
import { GoogleIcon, OutlookIcon, ICloudIcon } from "./calendar-provider-icons";
import { AccountCard } from "./calendar-account-card";
import { RemoveAccountDialog } from "./remove-account-dialog";

function WorkingHoursCard() {
  const { t } = useTranslation();
  const { user, updateUser } = useAuth();
  const [isSaving, setIsSaving] = React.useState(false);

  const workStartHour = user?.preferences?.workStartHour ?? 9;
  const workEndHour = user?.preferences?.workEndHour ?? 18;

  const handleStartChange = async (value: string) => {
    const hour = parseInt(value, 10);
    if (hour >= workEndHour) {
      toast({
        variant: "destructive",
        title: t("settings.calendars.workingHours.startBeforeEnd"),
      });
      return;
    }
    setIsSaving(true);
    await updateUser({
      preferences: {
        ...(user?.preferences ?? { themeMode: "system" as const, colorTheme: "default", fontFamily: "geist" }),
        workStartHour: hour,
        workEndHour,
      },
    });
    setIsSaving(false);
    toast({ title: t("settings.calendars.workingHours.updated") });
  };

  const handleEndChange = async (value: string) => {
    const hour = parseInt(value, 10);
    if (hour <= workStartHour) {
      toast({
        variant: "destructive",
        title: t("settings.calendars.workingHours.endAfterStart"),
      });
      return;
    }
    setIsSaving(true);
    await updateUser({
      preferences: {
        ...(user?.preferences ?? { themeMode: "system" as const, colorTheme: "default", fontFamily: "geist" }),
        workStartHour,
        workEndHour: hour,
      },
    });
    setIsSaving(false);
    toast({ title: t("settings.calendars.workingHours.updated") });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          {t("settings.calendars.workingHours.title")}
        </CardTitle>
        <CardDescription>
          {t("settings.calendars.workingHours.description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <Label>{t("settings.calendars.workingHours.startTime")}</Label>
            <Select value={String(workStartHour)} onValueChange={handleStartChange} disabled={isSaving}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 24 }, (_, i) => (
                  <SelectItem key={i} value={String(i)}>
                    {formatHourLabel(i, "full")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <span className="pb-2 text-muted-foreground">
            {t("settings.calendars.workingHours.to")}
          </span>
          <div className="min-w-0 flex-1 space-y-2">
            <Label>{t("settings.calendars.workingHours.endTime")}</Label>
            <Select value={String(workEndHour)} onValueChange={handleEndChange} disabled={isSaving}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 24 }, (_, i) => (
                  <SelectItem key={i} value={String(i)}>
                    {formatHourLabel(i, "full")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CalendarDisplayCard() {
  const { t } = useTranslation();
  const { user, updateUser } = useAuth();
  const [isSaving, setIsSaving] = React.useState(false);

  const showDeclinedEvents = user?.preferences?.showDeclinedEvents ?? true;
  const showProjectedTasks = user?.preferences?.showProjectedTasks ?? true;
  const showActualTime = user?.preferences?.showActualTime ?? true;

  const savePreference = async (
    key: "showDeclinedEvents" | "showProjectedTasks" | "showActualTime",
    checked: boolean,
    toastTitleKey: string
  ) => {
    setIsSaving(true);
    await updateUser({
      preferences: {
        ...(user?.preferences ?? { themeMode: "system" as const, colorTheme: "default", fontFamily: "geist" }),
        [key]: checked,
      },
    });
    setIsSaving(false);
    toast({ title: t(toastTitleKey) });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("settings.calendars.display.title")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <Label htmlFor="show-declined-events">
              {t("settings.calendars.display.showDeclinedLabel")}
            </Label>
            <p className="text-sm text-muted-foreground">
              {t("settings.calendars.display.showDeclinedDescription")}
            </p>
          </div>
          <Switch
            id="show-declined-events"
            checked={showDeclinedEvents}
            onCheckedChange={(checked) =>
              savePreference(
                "showDeclinedEvents",
                checked,
                checked
                  ? "settings.calendars.display.declinedShown"
                  : "settings.calendars.display.declinedHidden"
              )
            }
            disabled={isSaving}
          />
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <Label htmlFor="show-projected-tasks">
              {t("settings.calendars.display.showProjectedLabel")}
            </Label>
            <p className="text-sm text-muted-foreground">
              {t("settings.calendars.display.showProjectedDescription")}
            </p>
          </div>
          <Switch
            id="show-projected-tasks"
            checked={showProjectedTasks}
            onCheckedChange={(checked) =>
              savePreference(
                "showProjectedTasks",
                checked,
                checked
                  ? "settings.calendars.display.projectedShown"
                  : "settings.calendars.display.projectedHidden"
              )
            }
            disabled={isSaving}
          />
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <Label htmlFor="show-actual-time">
              {t("settings.calendars.display.showActualLabel")}
            </Label>
            <p className="text-sm text-muted-foreground">
              {t("settings.calendars.display.showActualDescription")}
            </p>
          </div>
          <Switch
            id="show-actual-time"
            checked={showActualTime}
            onCheckedChange={(checked) =>
              savePreference(
                "showActualTime",
                checked,
                checked
                  ? "settings.calendars.display.actualShown"
                  : "settings.calendars.display.actualHidden"
              )
            }
            disabled={isSaving}
          />
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Calendar Settings Tab
 * Manages calendar account connections and individual calendar settings
 */
export function CalendarSettings() {
  const { t } = useTranslation();
  const [iCloudDialogOpen, setICloudDialogOpen] = React.useState(false);
  const [removeDialogOpen, setRemoveDialogOpen] = React.useState(false);
  const [accountToRemove, setAccountToRemove] = React.useState<Parameters<typeof RemoveAccountDialog>[0]["account"]>(null);

  const { data: accounts, isLoading: isLoadingAccounts } = useCalendarAccounts();
  const { data: calendars, isLoading: isLoadingCalendars } = useCalendars();
  const disconnectMutation = useDisconnectAccount();
  const syncMutation = useSyncAccount();
  const updateCalendarMutation = useUpdateCalendar();
  const initiateOAuthMutation = useInitiateOAuth();

  const isLoading = isLoadingAccounts || isLoadingCalendars;

  // Group calendars by account
  const calendarsByAccount = React.useMemo(() => {
    if (!calendars) return {};
    return calendars.reduce<Record<string, Calendar[]>>((acc, calendar) => {
      const accountCalendars = acc[calendar.accountId] ?? [];
      accountCalendars.push(calendar);
      acc[calendar.accountId] = accountCalendars;
      return acc;
    }, {});
  }, [calendars]);

  const handleConnectGoogle = () => {
    initiateOAuthMutation.mutate("google");
  };

  const handleConnectOutlook = () => {
    initiateOAuthMutation.mutate("outlook");
  };

  const handleRemoveAccount = () => {
    if (accountToRemove) {
      disconnectMutation.mutate(accountToRemove.id, {
        onSuccess: () => {
          setRemoveDialogOpen(false);
          setAccountToRemove(null);
        },
      });
    }
  };

  const handleUpdateCalendar = (
    calendarId: string,
    data: {
      isEnabled?: boolean;
      isDefaultForEvents?: boolean;
      isDefaultForTasks?: boolean;
      color?: string | null;
    }
  ) => {
    updateCalendarMutation.mutate({ calendarId, data });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.calendars.integration.title")}</CardTitle>
          <CardDescription>
            {t("settings.calendars.integration.descriptionLoading")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-sm text-muted-foreground">
              {t("settings.calendars.loading")}
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <WorkingHoursCard />
      <CalendarDisplayCard />
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.calendars.integration.title")}</CardTitle>
          <CardDescription>
            {t("settings.calendars.integration.description")}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Connect buttons */}
          <div className="flex flex-wrap gap-2">
            <Button 
              variant="outline" 
              onClick={handleConnectGoogle}
              disabled={initiateOAuthMutation.isPending}
            >
              {initiateOAuthMutation.isPending && initiateOAuthMutation.variables === "google" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <GoogleIcon className="mr-2 h-4 w-4" />
              )}
              {t("settings.calendars.addGoogle")}
            </Button>
            <Button 
              variant="outline" 
              onClick={handleConnectOutlook}
              disabled={initiateOAuthMutation.isPending}
            >
              {initiateOAuthMutation.isPending && initiateOAuthMutation.variables === "outlook" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <OutlookIcon className="mr-2 h-4 w-4" />
              )}
              {t("settings.calendars.addOutlook")}
            </Button>
            <Button variant="outline" onClick={() => setICloudDialogOpen(true)}>
              <ICloudIcon className="mr-2 h-4 w-4" />
              {t("settings.calendars.addICloud")}
            </Button>
          </div>

          {/* Connected accounts */}
          {accounts && accounts.length > 0 ? (
            <div className="space-y-4">
              <h3 className="text-sm font-medium">
                {t("settings.calendars.connectedAccounts")}
              </h3>
              {accounts.map((account) => (
                <AccountCard
                  key={account.id}
                  account={account}
                  calendars={calendarsByAccount[account.id] || []}
                  onSync={() => syncMutation.mutate({ accountId: account.id })}
                  onForceResync={() =>
                    syncMutation.mutate({
                      accountId: account.id,
                      force: true,
                    })
                  }
                  onRemove={() => {
                    setAccountToRemove(account);
                    setRemoveDialogOpen(true);
                  }}
                  onUpdateCalendar={handleUpdateCalendar}
                  isSyncing={
                    syncMutation.isPending &&
                    syncMutation.variables?.accountId === account.id
                  }
                  isUpdatingCalendar={updateCalendarMutation.isPending}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <Plus className="mx-auto h-8 w-8 text-muted-foreground/50" />
              <h3 className="mt-2 text-sm font-medium">
                {t("settings.calendars.emptyTitle")}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("settings.calendars.emptyDescription")}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <ICloudConnectDialog
        open={iCloudDialogOpen}
        onOpenChange={setICloudDialogOpen}
      />
      <RemoveAccountDialog
        account={accountToRemove}
        open={removeDialogOpen}
        onOpenChange={setRemoveDialogOpen}
        onConfirm={handleRemoveAccount}
        isLoading={disconnectMutation.isPending}
      />
    </div>
  );
}
