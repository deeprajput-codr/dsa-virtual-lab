// Password rules for registration and password sign-in.
export const PASSWORD_RULES = [
  { id: "length", label: "At least 6 characters", test: (p: string) => p.length >= 6 },
  { id: "upper", label: "One capital letter (A to Z)", test: (p: string) => /[A-Z]/.test(p) },
  { id: "number", label: "One number (0 to 9)", test: (p: string) => /[0-9]/.test(p) },
  { id: "special", label: "One special character, for example ! @ # $ %", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

export function unmetPasswordRules(password: string): string[] {
  return PASSWORD_RULES.filter((r) => !r.test(password)).map((r) => r.label);
}
