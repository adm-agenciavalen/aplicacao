import { createMiddleware } from "@tanstack/react-start";

/** For team server functions: rejects requests without a valid session. */
export const requireAdmin = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const { currentAdmin } = await import("./auth.server");
  const admin = await currentAdmin();
  if (!admin) throw new Error("Unauthorized: sessão expirada. Entre novamente.");
  return next({ context: { admin } });
});
