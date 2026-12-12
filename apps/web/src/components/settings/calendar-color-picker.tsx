import * as React from "react";
import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui";
import { cn } from "@/lib/utils";

/**
 * Curated palette — 14 colors covering the main hue ranges Google
 * Calendar uses, plus a "Default" reset that clears the override and
 * falls back to whatever the provider returned. Hex values are
 * roughly aligned with Google's "Tomato / Tangerine / Banana / ..."
 * set so users coming from Google Calendar see familiar choices.
 */
const PALETTE: Array<{ labelKey: string; hex: string }> = [
  { labelKey: "settings.calendars.colors.tomato", hex: "#D50000" },
  { labelKey: "settings.calendars.colors.tangerine", hex: "#F4511E" },
  { labelKey: "settings.calendars.colors.banana", hex: "#F6BF26" },
  { labelKey: "settings.calendars.colors.sage", hex: "#33B679" },
  { labelKey: "settings.calendars.colors.basil", hex: "#0B8043" },
  { labelKey: "settings.calendars.colors.peacock", hex: "#039BE5" },
  { labelKey: "settings.calendars.colors.blueberry", hex: "#3F51B5" },
  { labelKey: "settings.calendars.colors.lavender", hex: "#7986CB" },
  { labelKey: "settings.calendars.colors.grape", hex: "#8E24AA" },
  { labelKey: "settings.calendars.colors.flamingo", hex: "#E67C73" },
  { labelKey: "settings.calendars.colors.graphite", hex: "#616161" },
  { labelKey: "settings.calendars.colors.birch", hex: "#A79B8E" },
  { labelKey: "settings.calendars.colors.cobalt", hex: "#1A73E8" },
  { labelKey: "settings.calendars.colors.eucalyptus", hex: "#00897B" },
];

interface CalendarColorPickerProps {
  /** Current color — provider's at first sync, the user's after. */
  value: string | null;
  /** True while the API call is in flight — disables the trigger. */
  disabled?: boolean;
  onChange: (next: string) => void;
  /**
   * Clears the color back to null. The dot then renders in the
   * neutral fallback (grey). We intentionally don't call this
   * "Reset to provider color" because we don't store the provider's
   * original color separately — sync only writes color on the
   * initial insert, so once cleared, the provider color does NOT
   * come back unless the user disconnects + reconnects the account.
   */
  onClear?: () => void;
}

/**
 * Compact swatch button + popover palette. Click the swatch to open
 * the picker; click any color to commit and close. Used in the
 * calendar settings row to let users override the color the
 * provider assigned (handy when two calendars happened to share the
 * same color from Google's defaults).
 */
export function CalendarColorPicker({
  value,
  disabled,
  onChange,
  onClear,
}: CalendarColorPickerProps) {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const display = value ?? "#6B7280";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label={t("settings.calendars.changeColor")}
          className={cn(
            "h-3 w-3 shrink-0 rounded-full border border-border/40 transition-shadow hover:ring-2 hover:ring-offset-1 hover:ring-offset-background hover:ring-border",
            disabled && "cursor-not-allowed opacity-50"
          )}
          style={{ backgroundColor: display }}
        />
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-2"
        align="start"
        side="bottom"
        sideOffset={6}
      >
        <div className="grid grid-cols-7 gap-1.5">
          {PALETTE.map((c) => {
            const isCurrent =
              !!value && value.toLowerCase() === c.hex.toLowerCase();
            return (
              <button
                key={c.hex}
                type="button"
                title={t(c.labelKey)}
                onClick={() => {
                  onChange(c.hex);
                  setOpen(false);
                }}
                aria-label={t(c.labelKey)}
                className={cn(
                  "relative h-6 w-6 rounded-full border border-border/40 transition-transform hover:scale-110 focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-1 focus:ring-offset-background"
                )}
                style={{ backgroundColor: c.hex }}
              >
                {isCurrent && (
                  <Check
                    className="absolute inset-0 m-auto h-3 w-3 text-white drop-shadow-sm"
                    aria-hidden
                  />
                )}
              </button>
            );
          })}
        </div>
        {onClear && value !== null && (
          <button
            type="button"
            onClick={() => {
              onClear();
              setOpen(false);
            }}
            className="mt-2 w-full rounded px-2 py-1 text-left text-xs text-muted-foreground hover:bg-muted/50"
          >
            {t("settings.calendars.clearColor")}
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}
