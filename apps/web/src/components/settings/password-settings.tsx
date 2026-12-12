import * as React from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { Loader2, Eye, EyeOff, Check } from "lucide-react";
import {
  Button,
  Input,
  Label,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { toast } from "@/hooks/use-toast";
import { getApi } from "@/lib/api";

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const PASSWORD_REQUIREMENTS = [
  { label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "One lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { label: "One number", test: (p: string) => /[0-9]/.test(p) },
];

const PASSWORD_REQUIREMENT_LABEL_KEYS = [
  "settings.security.requirements.minLength",
  "settings.security.requirements.uppercase",
  "settings.security.requirements.lowercase",
  "settings.security.requirements.number",
];

interface PasswordInputProps {
  id: string;
  label: string;
  placeholder: string;
  autoComplete: string;
  showPassword: boolean;
  onToggleShow: () => void;
  disabled: boolean;
  error?: string;
  register: ReturnType<typeof useForm<PasswordForm>>["register"];
  registerOptions: Parameters<ReturnType<typeof useForm<PasswordForm>>["register"]>[1];
}

function PasswordInput({
  id,
  label,
  placeholder,
  autoComplete,
  showPassword,
  onToggleShow,
  disabled,
  error,
  register,
  registerOptions,
}: PasswordInputProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={showPassword ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          {...register(id as keyof PasswordForm, registerOptions)}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
          onClick={onToggleShow}
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </Button>
      </div>
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
}

export function PasswordSettings() {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = React.useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<PasswordForm>({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPassword = watch("newPassword");

  const onSubmit = async (data: PasswordForm) => {
    if (data.newPassword !== data.confirmPassword) {
      toast({
        variant: "destructive",
        title: t("settings.security.mismatchTitle"),
        description: t("settings.security.mismatchDescription"),
      });
      return;
    }

    setIsLoading(true);
    try {
      const api = getApi();
      await api.auth.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      
      toast({
        title: t("settings.security.changedTitle"),
        description: t("settings.security.changedDescription"),
      });
      
      reset();
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("settings.security.changeFailedTitle"),
        description:
          error instanceof Error
            ? error.message
            : t("settings.security.changeFailedFallback"),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("settings.security.passwordTitle")}</CardTitle>
        <CardDescription>
          {t("settings.security.passwordDescription")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <PasswordInput
            id="currentPassword"
            label={t("settings.security.currentPassword")}
            placeholder={t("settings.security.currentPasswordPlaceholder")}
            autoComplete="current-password"
            showPassword={showCurrentPassword}
            onToggleShow={() => setShowCurrentPassword(!showCurrentPassword)}
            disabled={isLoading}
            error={errors.currentPassword?.message}
            register={register}
            registerOptions={{
              required: t("settings.security.currentPasswordRequired"),
            }}
          />

          <div className="grid gap-2">
            <PasswordInput
              id="newPassword"
              label={t("settings.security.newPassword")}
              placeholder={t("settings.security.newPasswordPlaceholder")}
              autoComplete="new-password"
              showPassword={showNewPassword}
              onToggleShow={() => setShowNewPassword(!showNewPassword)}
              disabled={isLoading}
              error={errors.newPassword?.message}
              register={register}
              registerOptions={{
                required: t("settings.security.newPasswordRequired"),
                minLength: {
                  value: 8,
                  message: t("settings.security.minLength"),
                },
                validate: {
                  hasUppercase: (value) =>
                    /[A-Z]/.test(value) ||
                    t("settings.security.uppercase"),
                  hasLowercase: (value) =>
                    /[a-z]/.test(value) ||
                    t("settings.security.lowercase"),
                  hasNumber: (value) =>
                    /[0-9]/.test(value) || t("settings.security.number"),
                },
              }}
            />

            {/* Password Requirements */}
            {newPassword && (
              <div className="mt-2 space-y-1">
                {PASSWORD_REQUIREMENTS.map((req, index) => {
                  const passed = req.test(newPassword);
                  return (
                    <div
                      key={index}
                      className={`flex items-center gap-2 text-sm ${
                        passed ? "text-green-600" : "text-muted-foreground"
                      }`}
                    >
                      <Check
                        className={`h-3 w-3 ${passed ? "opacity-100" : "opacity-30"}`}
                      />
                      {t(PASSWORD_REQUIREMENT_LABEL_KEYS[index]!)}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <PasswordInput
            id="confirmPassword"
            label={t("settings.security.confirmPassword")}
            placeholder={t("settings.security.confirmPasswordPlaceholder")}
            autoComplete="new-password"
            showPassword={showConfirmPassword}
            onToggleShow={() => setShowConfirmPassword(!showConfirmPassword)}
            disabled={isLoading}
            error={errors.confirmPassword?.message}
            register={register}
            registerOptions={{
              required: t("settings.security.confirmRequired"),
              validate: (value) =>
                value === newPassword ||
                t("settings.security.passwordsDoNotMatch"),
            }}
          />

          <div className="flex justify-end">
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("settings.security.changePasswordButton")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
