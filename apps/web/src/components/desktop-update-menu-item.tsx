/**
 * "Check for updates" menu item for the desktop app.
 *
 * Renders the current app version plus a manual update check that always gives
 * feedback via toast — "you're on the latest" when current, an actionable
 * "update now" when behind. Complements the passive auto-check banner, which is
 * invisible when there's nothing to install. Renders nothing on web.
 */

import * as React from "react";
import { useTranslation } from "react-i18next";
import { RefreshCw } from "lucide-react";
import { isDesktop } from "@/lib/desktop";
import {
  getAppVersion,
  checkForUpdate,
  downloadAndInstallUpdate,
} from "@/lib/updater";
import { toast } from "@/hooks/use-toast";
import { DropdownMenuItem, ToastAction } from "@/components/ui";

export function DesktopUpdateMenuItem() {
  const { t } = useTranslation();
  const [version, setVersion] = React.useState<string | null>(null);
  const [checking, setChecking] = React.useState(false);

  React.useEffect(() => {
    if (!isDesktop()) return;
    void getAppVersion().then(setVersion);
  }, []);

  if (!isDesktop()) return null;

  const handleCheck = async (event: Event) => {
    // Keep the dropdown from closing so the spinner stays visible.
    event.preventDefault();
    if (checking) return;
    setChecking(true);

    try {
      const update = await checkForUpdate();

      if (update) {
        toast({
          title: t("update.menu.versionAvailable", { version: update.version }),
          description: t("update.menu.readyToInstall"),
          action: (
            <ToastAction
              altText={t("update.menu.updateNow")}
              onClick={() => {
                void handleInstall(update.version);
              }}
            >
              {t("update.menu.updateNow")}
            </ToastAction>
          ),
        });
      } else {
        toast({
          title: t("update.menu.upToDate"),
          description: version
            ? t("update.menu.latestVersion", { version })
            : t("update.menu.onLatestVersion"),
        });
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: t("update.menu.checkFailed"),
        description:
          err instanceof Error ? err.message : String(err || t("update.menu.tryAgainLater")),
      });
    } finally {
      setChecking(false);
    }
  };

  const handleInstall = async (nextVersion: string) => {
    const { id, update, dismiss } = toast({
      title: t("update.menu.installing", { version: nextVersion }),
      description: t("update.menu.downloadingRestart"),
      duration: Infinity,
    });

    try {
      await downloadAndInstallUpdate();
      // Normally the app relaunches before reaching here.
      dismiss();
    } catch (err) {
      update({
        id,
        variant: "destructive",
        title: t("update.menu.failed"),
        description:
          err instanceof Error ? err.message : String(err || t("update.menu.tryAgainLater")),
      });
    }
  };

  return (
    <DropdownMenuItem
      className="text-[13px] py-1.5 cursor-pointer"
      onSelect={(e) => {
        void handleCheck(e);
      }}
    >
      <RefreshCw
        className={`mr-2 h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`}
      />
      <span className="flex-1">{t("update.menu.checkForUpdates")}</span>
      {version && (
        <span className="ml-2 text-[11px] text-muted-foreground tabular-nums">
          {version}
        </span>
      )}
    </DropdownMenuItem>
  );
}
