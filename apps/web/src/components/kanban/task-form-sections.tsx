import * as React from "react";
import { useTranslation } from "react-i18next";
import { Calendar, Clock, FileText } from "lucide-react";
import { cn, TIME_PRESETS_NUMERIC } from "@/lib/utils";
import { Button, Input, Label, Textarea } from "@/components/ui";

interface TitleSectionProps {
  title: string;
  isCompleted: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
}

export function TitleSection({
  title,
  isCompleted,
  onChange,
  onBlur,
}: TitleSectionProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-2">
      <Label htmlFor="task-title">{t("task.fields.title")}</Label>
      <Input
        id="task-title"
        value={title}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={cn(
          "text-lg font-semibold",
          isCompleted && "line-through text-muted-foreground"
        )}
      />
    </div>
  );
}

interface DateSectionProps {
  scheduledDate: string;
  onChange: (value: string) => void;
}

export function DateSection({ scheduledDate, onChange }: DateSectionProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-2">
      <Label htmlFor="task-date" className="flex items-center gap-2">
        <Calendar className="h-4 w-4" />
        {t("task.fields.scheduledDate")}
      </Label>
      <Input
        id="task-date"
        type="date"
        value={scheduledDate}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/** @deprecated Use TIME_PRESETS_NUMERIC from @/lib/utils instead */
export const ESTIMATED_TIME_OPTIONS = TIME_PRESETS_NUMERIC;

interface EstimatedTimeSectionProps {
  estimatedMins: number | null;
  onChange: (value: number | null) => void;
}

export function EstimatedTimeSection({
  estimatedMins,
  onChange,
}: EstimatedTimeSectionProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2">
        <Clock className="h-4 w-4" />
        {t("task.fields.estimatedTime")}
      </Label>
      <div className="flex flex-wrap gap-2">
        {ESTIMATED_TIME_OPTIONS.map((option) => (
          <Button
            key={option.value}
            variant={estimatedMins === option.value ? "default" : "outline"}
            size="sm"
            onClick={() =>
              onChange(estimatedMins === option.value ? null : option.value)
            }
          >
            {t(option.labelKey)}
          </Button>
        ))}
      </div>
    </div>
  );
}

interface NotesSectionProps {
  notes: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}

export function NotesSection({ notes, onChange, onBlur }: NotesSectionProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-2">
      <Label htmlFor="task-notes" className="flex items-center gap-2">
        <FileText className="h-4 w-4" />
        {t("task.fields.notes")}
      </Label>
      <Textarea
        id="task-notes"
        value={notes}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={t("task.fields.addNotes")}
        rows={4}
      />
    </div>
  );
}
