import { describe, expect, it } from "vitest";
import { loginHelpSchema, redactLoginDetails, loginHelpError } from "./login-help";

const input = { problem: "Safari refuse mes identifiants après les avoir retapés.", device: "iPhone / Safari", consent: true };
describe("login troubleshooting safety", () => {
  it("accepts a useful problem without a session or password", () => { expect(loginHelpSchema.safeParse(input).success).toBe(true); });
  it("requires explicit consent before sending to AI", () => { expect(loginHelpSchema.safeParse({ ...input, consent: false }).success).toBe(false); });
  it("rejects a supplied password", () => { expect(loginHelpSchema.safeParse({ ...input, problem: "Mon mot de passe est ExempleConfidentiel et Safari le refuse." }).success).toBe(false); });
  it("bounds descriptions", () => { expect(loginHelpSchema.safeParse({ ...input, problem: "a".repeat(1201) }).success).toBe(false); });
  it("removes email and phone from model input", () => { expect(redactLoginDetails("Contact test@example.com +227 70 93 06 51")).toBe("Contact [email masqué] [numéro masqué]"); });
  it("gives credit recovery rather than automatic replay", () => { expect(loginHelpError("payment_required")).toContain("rechargés dans Lovable"); });
});