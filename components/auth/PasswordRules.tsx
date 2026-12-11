import { Check, Circle } from "lucide-react";

// Same rules as /api/auth/register and /api/auth/reset-password.
const rules = [
  { label: "6 or more characters", test: (p: string) => p.length >= 6 },
  { label: "An uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "A lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { label: "A number", test: (p: string) => /\d/.test(p) },
];

export const isStrongPassword = (password: string) =>
  rules.every((rule) => rule.test(password));

export default function PasswordRules({ password }: { password: string }) {
  return (
    <ul
      aria-label="Password rules"
      className="grid grid-cols-1 gap-x-5 gap-y-1.5 text-sm min-[400px]:grid-cols-2"
    >
      {rules.map((rule) => {
        const met = rule.test(password);
        const Icon = met ? Check : Circle;
        return (
          <li
            key={rule.label}
            className={`flex items-center gap-2 ${
              met ? "text-green-800" : "text-gray-600"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            {rule.label}
            {met && <span className="sr-only">(met)</span>}
          </li>
        );
      })}
    </ul>
  );
}
