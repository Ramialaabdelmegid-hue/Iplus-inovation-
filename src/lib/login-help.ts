import { z } from "zod";

export function containsLoginSecret(text: string): boolean {
  return /(?:mot de passe|password|code de (?:connexion|vérification)|otp)\s*(?:est\s+|[:=]\s*)\S+/i.test(text)
    || /\b(?:sk-|sb_secret_|eyJ)[A-Za-z0-9_.-]{12,}/.test(text);
}

export const loginHelpSchema = z.object({
  problem: z.string().trim().min(15, "Décris ton problème en au moins 15 caractères.").max(1200, "Limite ta description à 1 200 caractères.")
    .refine(text => !containsLoginSecret(text), "Retire tout mot de passe, code ou clé de ta description."),
  device: z.enum(["iPhone / Safari", "Android", "Ordinateur", "Autre"]),
  consent: z.literal(true, { errorMap: () => ({ message: "Autorise l’envoi de ta description à l’assistant IA." }) }),
});

export function redactLoginDetails(text: string): string {
  return text.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email masqué]")
    .replace(/(?:\+?\d[\s.-]?){8,}/g, "[numéro masqué]");
}

export function loginHelpError(code: string): string {
  if (code === "payment_required") return "L’aide IA n’a plus de crédits disponibles. Les crédits IA doivent être rechargés dans Lovable.";
  if (code === "rate_limited") return "L’assistant est très sollicité. Patiente avant de demander de nouveaux conseils.";
  if (["permission_denied", "authentication_error", "configuration_error"].includes(code)) return "L’aide IA est indisponible : sa configuration ou son accès doit être vérifié dans Lovable.";
  return "La génération n’a pas abouti. Ta description est conservée. Une demande a pu être comptabilisée ; ne relance pas plusieurs fois.";
}