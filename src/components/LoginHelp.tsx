import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLoginHelp } from "@/lib/login-help.functions";
import { loginHelpSchema } from "@/lib/login-help";

export function LoginHelp() {
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState("");
  const [device, setDevice] = useState("iPhone / Safari");
  const [consent, setConsent] = useState(false);
  const [validationError, setValidationError] = useState("");
  const requestHelp = useServerFn(getLoginHelp);
  const help = useMutation({ mutationFn: requestHelp, retry: false });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (help.isPending) return;
    const parsed = loginHelpSchema.safeParse({ problem, device, consent });
    if (!parsed.success) { setValidationError(parsed.error.issues[0]?.message ?? "Vérifie ta description."); return; }
    setValidationError("");
    help.reset();
    help.mutate({ data: parsed.data });
  }

  return <section className="mt-6 border-t border-border pt-5" aria-label="Aide de connexion">
    <Button type="button" variant="outline" className="h-auto w-full whitespace-normal py-3" aria-expanded={open} aria-controls="login-help-panel" onClick={() => setOpen(!open)}>
      <Sparkles className="h-4 w-4 shrink-0" />Besoin d’aide pour te connecter ?
    </Button>
    {open && <div id="login-help-panel" className="mt-5 space-y-4">
      <h2 className="font-semibold">Assistant de connexion</h2>
      <p className="text-sm text-muted-foreground">Décris ce qui bloque : message affiché, moment du problème et ce que tu as déjà essayé. N’écris jamais ton mot de passe ni un code de connexion.</p>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold">Ton appareil<select value={device} onChange={e => setDevice(e.target.value)} disabled={help.isPending} className="mt-2 h-11 w-full rounded-md border border-input bg-card px-3 font-normal">{["iPhone / Safari", "Android", "Ordinateur", "Autre"].map(value => <option key={value}>{value}</option>)}</select></label>
        <label className="block text-sm font-semibold">Décris ton problème<textarea value={problem} onChange={e => setProblem(e.target.value)} disabled={help.isPending} minLength={15} maxLength={1200} required rows={4} placeholder="Le site indique « Email ou mot de passe incorrect » sur Safari, même après avoir retapé mes identifiants." className="mt-2 w-full resize-y rounded-md border border-input bg-card p-3 text-sm font-normal" /></label>
        <p className="text-xs text-muted-foreground">{problem.length} / 1 200 caractères · Conseils générés par IA, sans accès à ton compte.</p>
        <label className="flex items-start gap-2 text-xs leading-relaxed"><input type="checkbox" checked={consent} disabled={help.isPending} onChange={e => setConsent(e.target.checked)} className="mt-1 shrink-0" />J’autorise l’envoi de cette description et du type d’appareil à OpenAI via AI Gateway pour générer des conseils. Cette demande utilise les crédits IA du site.</label>
        {validationError && <p role="alert" className="text-sm text-destructive">{validationError}</p>}
        <Button type="submit" disabled={help.isPending || !consent} className="h-11 w-full">{help.isPending ? <><LoaderCircle className="h-4 w-4 animate-spin" />Préparation des conseils…</> : "Obtenir des conseils"}</Button>
      </form>
      <div aria-live="polite" aria-busy={help.isPending}>
        {help.isPending && <p role="status" className="text-sm text-muted-foreground">L’assistant analyse ta description. Garde cette page ouverte.</p>}
        {(help.data?.error || help.isError) && <p role="alert" className="mt-3 text-sm text-destructive">{help.data?.error || "Impossible de joindre l’assistant. Ta description est conservée ; ne relance pas plusieurs fois."}</p>}
        {help.data?.advice && <div className="mt-4 rounded-md border border-border bg-secondary/50 p-4"><h3 className="mb-3 font-semibold">Tes étapes de dépannage</h3><p className="whitespace-pre-wrap text-sm leading-relaxed">{help.data.advice}</p></div>}
      </div>
      <p className="text-xs text-muted-foreground">Cette aide ne change pas ton mot de passe et ne débloque pas automatiquement ton compte.</p>
    </div>}
  </section>;
}