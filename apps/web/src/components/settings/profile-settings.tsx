import * as React from "react";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { Loader2, Camera } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useUploadAvatar, validateAvatarFile } from "@/hooks/useUploadAvatar";
import {
  Button,
  Input,
  Label,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Separator,
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui";
import { toast } from "@/hooks/use-toast";
import { cn, getAvatarUrl } from "@/lib/utils";
import { TimezoneSelector } from "./timezone-selector";

interface ProfileForm {
  name: string;
  email: string;
  timezone: string;
}

/**
 * Profile settings component for updating user personal information
 */
export function ProfileSettings() {
  const { t } = useTranslation();
  const { user, updateUser } = useAuth();
  const [isLoading, setIsLoading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const uploadAvatarMutation = useUploadAvatar();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty, dirtyFields },
  } = useForm<ProfileForm>({
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      timezone: user?.timezone ?? "America/New_York",
    },
  });

  const userInitials = React.useMemo(() => {
    if (!user?.name) return user?.email?.charAt(0).toUpperCase() ?? "U";
    return user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }, [user]);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file before uploading
    const validation = validateAvatarFile(file);
    if (!validation.valid) {
      toast({
        variant: "destructive",
        title: t("settings.profile.invalidFileTitle"),
        description: validation.error,
      });
      // Reset the input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    // Upload the file
    uploadAvatarMutation.mutate(file, {
      onSettled: () => {
        // Reset the input so the same file can be selected again if needed
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      },
    });
  };

  const isUploadingAvatar = uploadAvatarMutation.isPending;

  const onSubmit = async (data: ProfileForm) => {
    setIsLoading(true);
    try {
      await updateUser({
        name: data.name,
        timezone: data.timezone,
        timezoneManuallySet: dirtyFields.timezone === true,
      });
      toast({
        title: t("settings.profile.updatedTitle"),
        description: t("settings.profile.updatedDescription"),
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("settings.profile.updateFailedTitle"),
        description:
          error instanceof Error
            ? error.message
            : t("settings.profile.updateFailedFallback"),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("settings.profile.title")}</CardTitle>
        <CardDescription>
          {t("settings.profile.description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Avatar Section */}
          <div className="flex items-center gap-4">
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              aria-label={t("settings.profile.uploadAvatar")}
            />
            
            {/* Clickable avatar with hover overlay */}
            <button
              type="button"
              onClick={handleAvatarClick}
              disabled={isUploadingAvatar}
              className="group relative rounded-full focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              aria-label={t("settings.profile.changeAvatar")}
            >
              <Avatar className="h-20 w-20">
                <AvatarImage src={getAvatarUrl(user?.avatarUrl)} />
                <AvatarFallback className="text-lg">{userInitials}</AvatarFallback>
              </Avatar>
              
              {/* Hover overlay with camera icon */}
              <div
                className={cn(
                  "absolute inset-0 flex items-center justify-center rounded-full transition-opacity",
                  "bg-black/60 dark:bg-black/70",
                  isUploadingAvatar
                    ? "opacity-100"
                    : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                )}
              >
                {isUploadingAvatar ? (
                  <Loader2 className="h-6 w-6 animate-spin text-white" />
                ) : (
                  <Camera className="h-6 w-6 text-white" />
                )}
              </div>
            </button>
            
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAvatarClick}
                disabled={isUploadingAvatar}
              >
                {isUploadingAvatar ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("settings.profile.uploading")}
                  </>
                ) : (
                  t("settings.profile.changeAvatarButton")
                )}
              </Button>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("settings.profile.avatarHint")}
              </p>
            </div>
          </div>

          <Separator />

          {/* Form Fields */}
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">{t("settings.profile.displayName")}</Label>
              <Input
                id="name"
                {...register("name", {
                  required: t("settings.profile.nameRequired"),
                })}
                disabled={isLoading}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="email">{t("settings.profile.email")}</Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                disabled
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground">
                {t("settings.profile.emailHint")}
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="timezone">{t("settings.profile.timezone")}</Label>
              <Controller
                name="timezone"
                control={control}
                render={({ field }) => (
                  <TimezoneSelector
                    id="timezone"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isLoading}
                  />
                )}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isLoading || !isDirty}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("settings.profile.saveChanges")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default ProfileSettings;
