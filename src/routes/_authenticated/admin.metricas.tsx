import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";

import { AdminError, AdminFrame, AdminNotFound, AdminPending } from "@/components/admin/AdminFrame";
import { UtmReport } from "@/components/admin/UtmReport";
import { metricsQuery, utmQuery } from "@/lib/admin-queries";
import { stages } from "@/lib/catalog";

export const Route = createFileRoute("/_authenticated/admin/metricas")({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(utmQuery);
    return context.queryClient.ensureQueryData(metricsQuery);
  },
  head: () => ({
    meta: [
      { title: "Métricas do funil | Valen" },
      { name: "description", content: "Métricas do funil de aplicação da Agência Valen." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Métricas do funil | Valen" },
      { property: "og:description", content: "Métricas do funil de aplicação da Agência Valen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: MetricsPage,
});

const questions: Record<string, string> = {
  start: "Contato inicial",
  model: "O que deseja criar no digital?",
  ig: "Instagram profissional",
  experience: "Experiência com vendas",
  goals: "Objetivos comerciais",
  service: "Escolha da solução",
  app: "Ideia para o aplicativo",
  digital: "Ideia para o produto digital",
  proof: "Apresentação da condição especial",
  offer: "Oferta e preferência de pagamento",
};
const rate = (n: number, d: number) =>
  d
    ? new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 }).format(n / d)
    : "—";

function Cards({ values }: { values: [string, string | number][] }) {
  return (
    <div className="numbers">
      {values.map(([label, value]) => (
        <article key={label}>
          <strong>{value}</strong>
          <span>{label}</span>
        </article>
      ))}
    </div>
  );
}

function MetricsPage() {
  const queryClient = useQueryClient();
  const { data, isFetching, dataUpdatedAt } = useSuspenseQuery(metricsQuery);
  const m = data.metrics;
  const nav = <Link to="/admin">Voltar ao CRM</Link>;
  if (!data.admin || !m)
    return (
      <AdminFrame admin={false} email={data.email} nav={nav}>
        {null}
      </AdminFrame>
    );

  const byStep = new Map(m.rows.map((r) => [r.step, r]));
  const entry = byStep.get("start") ?? { reached: 0, converted: 0 };
  const max = Math.max(0, ...m.rows.filter((r) => questions[r.step]).map((r) => r.lost));
  const top = Object.entries(questions)
    .filter(([step]) => max > 0 && byStep.get(step)?.lost === max)
    .map(([, label]) => label);

  return (
    <AdminFrame admin email={data.email} nav={nav}>
      <p className="eyebrow">Equipe comercial</p>
      <div className="intro">
        <h1>
          Métricas do <em>funil.</em>
        </h1>
        <button
          id="refresh"
          disabled={isFetching}
          onClick={() => void queryClient.invalidateQueries({ queryKey: ["metrics"] })}
        >
          Atualizar
        </button>
      </div>
      <p role="status" id="feedback">
        {isFetching
          ? "Carregando métricas…"
          : "Atualizado às " +
            new Date(dataUpdatedAt).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
      </p>
      <div id="report">
        <section>
          <h2>Aplicações no CRM</h2>
          <p>Todo o histórico de cadastros salvos.</p>
          <Cards
            values={[
              ["Cadastros iniciados", m.leads.started],
              ["Cadastros abertos", m.leads.started - m.leads.completed],
              ["Aplicações concluídas", m.leads.completed],
              ["Conclusão entre cadastros iniciados", rate(m.leads.completed, m.leads.started)],
            ]}
          />
        </section>
        <UtmReport />
        <section>
          <h2>Da visita à aplicação</h2>
          <p>
            Visitas à abertura com medição autorizada desde a ativação do painel. Recarregar a mesma
            jornada conta uma vez.
          </p>
          <Cards
            values={[
              ["Visitas medidas à abertura", entry.reached],
              ["Visitas que concluíram a aplicação", entry.converted],
              ["Conversão de visita em aplicação concluída", rate(entry.converted, entry.reached)],
            ]}
          />
        </section>
        <section>
          <h2>Onde as pessoas param?</h2>
          <p>
            Cada ponto mostra quantos cadastros chegaram à etapa. Quem avança também conta em todas
            as anteriores.
          </p>
          <ol id="stageFunnel" aria-label="Cadastros por etapa">
            {stages.map((name, index) => (
              <li key={name} style={{ "--inset": index * 5 + "%" } as CSSProperties}>
                <strong>{(m.funnel[index] ?? 0).toLocaleString("pt-BR")}</strong>
                <span>
                  Etapa {index + 1} · {name}
                </span>
              </li>
            ))}
          </ol>
          <details>
            <summary>Ver abandonos por pergunta</summary>
            <p>
              Consideramos abandono quando uma jornada medida fica aberta por 24 horas desde a
              última visualização. Se a pessoa avança ou conclui, o painel recalcula.
            </p>
            <p id="insight">
              {max
                ? "Maior número de abandonos: " + top.join(" / ") + " (" + max + " por tela)."
                : "Ainda não há abandonos medidos pelo critério de 24 horas."}
            </p>
            <div className="sheet">
              <table>
                <thead>
                  <tr>
                    <th>Tela ou pergunta</th>
                    <th>Jornadas que viram</th>
                    <th>Abandonos</th>
                    <th>Taxa de abandono</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(questions).map(([step, label]) => {
                    const row = byStep.get(step) ?? { reached: 0, lost: 0 };
                    return (
                      <tr key={step}>
                        <td>{label}</td>
                        <td>{row.reached}</td>
                        <td>{row.lost}</td>
                        <td>{rate(row.lost, row.reached)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </details>
        </section>
      </div>
    </AdminFrame>
  );
}
