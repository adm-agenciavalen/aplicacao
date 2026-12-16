import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

import logoImage from "@/assets/valen-logo.webp.asset.json";
import { logout } from "@/lib/auth.functions";

function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await logout();
    await navigate({ to: "/auth", replace: true });
  };
}

/** Shared header of the team area; shows a refusal instead of the content for non-admin accounts. */
export function AdminFrame({
  admin,
  email,
  nav,
  children,
}: {
  admin: boolean;
  email: string;
  nav?: ReactNode;
  children: ReactNode;
}) {
  const signOut = useSignOut();
  return (
    <div className="valen-crm">
      <header>
        <img src={logoImage.url} alt="Agência Valen" width={460} height={123} />
        <div className="hright">
          {nav ?? <span>Equipe comercial</span>}
          <button className="signout" onClick={() => void signOut()}>
            Sair
          </button>
        </div>
      </header>
      <main>
        {admin ? (
          children
        ) : (
          <div className="signbox">
            <p className="eyebrow">Equipe comercial</p>
            <h2>Sem acesso ao painel.</h2>
            <p>
              A conta {email || "atual"} não está na lista de acesso da equipe Valen. Entre com
              outra conta ou peça a liberação ao responsável.
            </p>
            <Link to="/">Voltar à aplicação</Link>
          </div>
        )}
      </main>
    </div>
  );
}

export function AdminPending() {
  return (
    <div className="valen-crm">
      <main>
        <p role="status">Carregando…</p>
      </main>
    </div>
  );
}

export function AdminError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="valen-crm">
      <main>
        <div className="signbox">
          <h2>Não foi possível carregar.</h2>
          <p>Confira o acesso da conta e a conexão, e tente novamente.</p>
          <button
            className="signout"
            onClick={() => {
              void router.invalidate();
              reset();
            }}
          >
            Tentar novamente
          </button>
        </div>
      </main>
    </div>
  );
}

export function AdminNotFound() {
  return (
    <div className="valen-crm">
      <main>
        <div className="signbox">
          <h2>Página não encontrada.</h2>
          <Link to="/admin">Voltar ao CRM</Link>
        </div>
      </main>
    </div>
  );
}
