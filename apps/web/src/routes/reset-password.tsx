import * as React from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { Loader2, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { AuthLayout, AuthHeader, AuthFooter } from "@/components/layout/auth-layout";
import { Button, Input, Label } from "@/components/ui";
import { toast } from "@/hooks/use-toast";
import { getApi } from "@/lib/api";
import { PasswordRequirementsList } from "./password-requirements";
import { ResetPasswordSuccessState, ResetPasswordErrorState } from "./reset-password-states";

interface ResetPasswordForm {
  newPassword: string;
  confirmPassword: string;
}

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const search = useSearch({ from: "/reset-password" });
  const token = (search as { token?: string })?.token || "";
  
  const [isLoading, setIsLoading] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [resetStatus, setResetStatus] = React.useState<"form" | "success" | "error">("form");
  const [errorMessage, setErrorMessage] = React.useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordForm>({
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPassword = watch("newPassword");

  // Check for token on mount
  React.useEffect(() => {
    if (!token) {
      setResetStatus("error");
      setErrorMessage(t("auth.reset.invalidToken"));
    }
  }, [token, t]);

  const onSubmit = async (data: ResetPasswordForm) => {
    if (!token) {
      setResetStatus("error");
      setErrorMessage(t("auth.reset.missingToken"));
      return;
    }

    if (data.newPassword !== data.confirmPassword) {
      toast({
        variant: "destructive",
        title: t("auth.reset.passwordsDontMatch"),
        description: t("auth.reset.passwordsMustMatch"),
      });
      return;
    }

    setIsLoading(true);
    try {
      const api = getApi();
      await api.auth.resetPassword(token, data.newPassword);
      setResetStatus("success");
    } catch (error) {
      setResetStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : t("auth.reset.failed")
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Success state
  if (resetStatus === "success") {
    return (
      <ResetPasswordSuccessState
        onNavigateToLogin={() => navigate({ to: "/login" })}
      />
    );
  }

  // Error state
  if (resetStatus === "error") {
    return (
      <ResetPasswordErrorState
        errorMessage={errorMessage}
        onNavigateToForgotPassword={() => navigate({ to: "/forgot-password" })}
        onNavigateToLogin={() => navigate({ to: "/login" })}
      />
    );
  }

  // Form state
  return (
    <AuthLayout>
      <AuthHeader
        title={t("auth.reset.title")}
        description={t("auth.reset.description")}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
        {/* New Password */}
        <div className="grid gap-2">
          <Label htmlFor="newPassword">{t("auth.fields.newPassword")}</Label>
          <div className="relative">
            <Input
              id="newPassword"
              type={showNewPassword ? "text" : "password"}
              placeholder={t("auth.reset.newPasswordPlaceholder")}
              autoComplete="new-password"
              disabled={isLoading}
              {...register("newPassword", {
                required: t("auth.validation.newPasswordRequired"),
                minLength: {
                  value: 8,
                  message: t("auth.validation.passwordMin8"),
                },
                validate: {
                  hasUppercase: (value) =>
                    /[A-Z]/.test(value) ||
                    t("auth.validation.uppercase"),
                  hasLowercase: (value) =>
                    /[a-z]/.test(value) ||
                    t("auth.validation.lowercase"),
                  hasNumber: (value) =>
                    /[0-9]/.test(value) ||
                    t("auth.validation.number"),
                },
              })}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
              onClick={() => setShowNewPassword(!showNewPassword)}
            >
              {showNewPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </Button>
          </div>
          {errors.newPassword && (
            <p className="text-sm text-destructive">
              {errors.newPassword.message}
            </p>
          )}

          {/* Password Requirements */}
          <PasswordRequirementsList password={newPassword} />
        </div>

        {/* Confirm Password */}
        <div className="grid gap-2">
          <Label htmlFor="confirmPassword">{t("auth.fields.confirmPasswordTitle")}</Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder={t("auth.reset.confirmPlaceholder")}
              autoComplete="new-password"
              disabled={isLoading}
              {...register("confirmPassword", {
                required: t("auth.validation.confirmNewPasswordRequired"),
                validate: (value) =>
                  value === newPassword || t("auth.validation.passwordsMismatch"),
              })}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </Button>
          </div>
          {errors.confirmPassword && (
            <p className="text-sm text-destructive">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <Button type="submit" disabled={isLoading} className="w-full h-9 text-[13px]">
          {isLoading && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
          {t("auth.reset.submit")}
        </Button>
      </form>

      <AuthFooter>
        <Button
          variant="link"
          className="text-sm text-muted-foreground p-0 h-auto"
          onClick={() => navigate({ to: "/login" })}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("auth.backToLogin")}
        </Button>
      </AuthFooter>
    </AuthLayout>
  );
}
