import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { currentAdmin, signIn, signOut } from "./auth.server";

export const getSession = createServerFn({ method: "GET" }).handler(async () => {
  const admin = await currentAdmin();
  return admin ? { email: admin.email } : null;
});

export const login = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({ email: z.string().trim().email().max(255), password: z.string().min(1).max(200) })
      .parse(d),
  )
  .handler(async ({ data }) => ({ ok: await signIn(data.email, data.password) }));

export const logout = createServerFn({ method: "POST" }).handler(async () => {
  await signOut();
  return { ok: true };
});
