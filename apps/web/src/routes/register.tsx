import * as React from "react";
import { useNavigate, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { AuthLayout, AuthHeader, AuthFooter } from "@/components/layout/auth-layout";
import { Button, Input, Label } from "@/components/ui";
import { toast } from "@/hooks/use-toast";
import { useSEO, SEO_CONFIGS } from "@/hooks/useSEO";
import { getSafeRedirect } from "@/lib/auth-redirect";

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function RegisterPage() {
  useSEO(SEO_CONFIGS.register);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const redirect = React.useMemo(getSafeRedirect, []);
  const goNext = React.useCallback(() => {
    if (redirect) void navigate({ href: redirect, replace: true });
    else void navigate({ to: "/app" });
  }, [navigate, redirect]);
  const { register: registerUser, isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = React.useState(false);
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>();

  const password = watch("password");

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      goNext();
    }
  }, [isAuthenticated, goNext]);

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
      });
      goNext();
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("auth.register.failed"),
        description:
          error instanceof Error ? error.message : t("auth.register.couldNotCreate"),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthHeader
        title={t("auth.register.title")}
        description={t("auth.register.description")}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="name">{t("auth.fields.name")}</Label>
          <Input
            id="name"
            type="text"
            placeholder={t("auth.register.namePlaceholder")}
            autoComplete="name"
            disabled={isLoading}
            {...register("name", {
              required: t("auth.validation.nameRequired"),
              minLength: {
                value: 2,
                message: t("auth.validation.nameMin2"),
              },
            })}
          />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="email">{t("auth.fields.email")}</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect="off"
            disabled={isLoading}
            {...register("email", {
              required: t("auth.validation.emailRequired"),
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: t("auth.validation.invalidEmail"),
              },
            })}
          />
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="password">{t("auth.fields.password")}</Label>
          <Input
            id="password"
            type="password"
            placeholder={t("auth.register.passwordPlaceholder")}
            autoComplete="new-password"
            disabled={isLoading}
            {...register("password", {
              required: t("auth.validation.passwordRequired"),
              minLength: {
                value: 8,
                message: t("auth.validation.passwordMin8"),
              },
            })}
          />
          {errors.password && (
            <p className="text-sm text-destructive">{errors.password.message}</p>
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="confirmPassword">{t("auth.fields.confirmPassword")}</Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder={t("auth.register.confirmPlaceholder")}
            autoComplete="new-password"
            disabled={isLoading}
            {...register("confirmPassword", {
              required: t("auth.validation.confirmPasswordRequired"),
              validate: (value) =>
                value === password || t("auth.validation.passwordsMismatch"),
            })}
          />
          {errors.confirmPassword && (
            <p className="text-sm text-destructive">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <Button type="submit" disabled={isLoading} className="w-full mt-2 h-9 text-[13px]">
          {isLoading && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
          {t("auth.register.submit")}
        </Button>
      </form>

      <AuthFooter>
        {t("auth.register.haveAccount")}{" "}
        <Link
          to="/login"
          search={redirect ? { redirect } : undefined}
          className="text-foreground hover:underline underline-offset-4"
        >
          {t("auth.register.signIn")}
        </Link>
      </AuthFooter>
    </AuthLayout>
  );
}
