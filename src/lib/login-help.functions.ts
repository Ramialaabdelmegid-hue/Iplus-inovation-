import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { loginHelpSchema } from "./login-help";

// Intentionally available while signed out. No account data is read or returned.
export const getLoginHelp = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => loginHelpSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { generateLoginHelp } = await import("./login-help.server");
    return generateLoginHelp(data);
  });