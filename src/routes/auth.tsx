import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import logoImage from "@/assets/valen-logo.webp.asset.json";
import { getSession, login } from "@/lib/auth.functions";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar | Equipe Valen" },
      {
        name: "description",
        content: "Acesso da equipe comercial da Agência Valen ao CRM e às métricas.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Entrar | Equipe Valen" },
      { property: "og:description", content: "Acesso da equipe comercial da Agência Valen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void getSession().then((session) => {
      if (session) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await login({ data: { email, password } });
      if (result.ok) {
        await navigate({ to: "/admin", replace: true });
        return;
      }
      setError("E-mail ou senha incorretos.");
    } catch {
      setError("Não foi possível entrar. Tente novamente.");
    }
    setBusy(false);
  }

  return (
    <div className="valen-crm">
      <header>
        <img src={logoImage.url} alt="Agência Valen" width={460} height={123} />
        <Link to="/">Voltar à aplicação</Link>
      </header>
      <main>
        <div className="signbox">
          <p className="eyebrow">Equipe comercial</p>
          <h1>
            Acesso da <em>equipe.</em>
          </h1>
          <p>Entre com o e-mail e a senha da equipe para abrir o CRM e as métricas do funil.</p>
          <form
            className="pagebox"
            onSubmit={(e) => void signIn(e)}
            style={{ display: "grid", gap: 10 }}
          >
            <input
              type="email"
              autoComplete="username"
              placeholder="E-mail"
              aria-label="E-mail"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              autoComplete="current-password"
              placeholder="Senha"
              aria-label="Senha"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit" className="provider" disabled={busy}>
              {busy ? "Entrando…" : "Entrar"}
            </button>
          </form>
          {error ? (
            <p className="notice" role="alert">
              {error}
            </p>
          ) : null}
        </div>
      </main>
    </div>
  );
}
