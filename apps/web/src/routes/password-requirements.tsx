import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";

export const PASSWORD_REQUIREMENTS = [
  { label: "auth.passwordRequirements.minLength", test: (pwd: string) => pwd.length >= 8 },
  { label: "auth.passwordRequirements.uppercase", test: (pwd: string) => /[A-Z]/.test(pwd) },
  { label: "auth.passwordRequirements.lowercase", test: (pwd: string) => /[a-z]/.test(pwd) },
  { label: "auth.passwordRequirements.number", test: (pwd: string) => /[0-9]/.test(pwd) },
];

interface PasswordRequirementsListProps {
  password: string;
}

export function PasswordRequirementsList({ password }: PasswordRequirementsListProps) {
  const { t } = useTranslation();
  if (!password) return null;
  
  return (
    <div className="mt-2 space-y-1">
      {PASSWORD_REQUIREMENTS.map((req, index) => {
        const passed = req.test(password);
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
            {t(req.label)}
          </div>
        );
      })}
    </div>
  );
}
