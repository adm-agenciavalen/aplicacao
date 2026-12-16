import { useQuery } from "@tanstack/react-query";
import { useMemo, useState, type CSSProperties } from "react";

import { utmQuery } from "@/lib/admin-queries";
import { stages } from "@/lib/catalog";
import {
  buildReport,
  dimensions,
  NO_UTM,
  periods,
  totals,
  type Dimension,
  type Period,
  type UtmGroup,
} from "@/lib/utm-report";

const pct = (n: number, d: number) =>
  d
    ? new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 }).format(n / d)
    : "—";

/** Shaded cell: the share of the group's applications that reached this point. */
function Share({ n, of }: { n: number; of: number }) {
  const share = of ? Math.round((n / of) * 100) : 0;
  return (
    <td className="share" style={{ "--share": share + "%" } as CSSProperties}>
      <strong>{n}</strong> <small>{pct(n, of)}</small>
    </td>
  );
}

function Row({ g, total }: { g: UtmGroup; total?: boolean }) {
  return (
    <tr className={total ? "total" : undefined}>
      <th scope="row" title={g.value}>
        {g.value}
      </th>
      <td>
        <strong>{g.started}</strong>
      </td>
      {stages.slice(1).map((name, i) => (
        <Share key={name} n={g.funnel[i + 1] ?? 0} of={g.started} />
      ))}
      <td>{g.negotiating}</td>
      <Share n={g.won} of={g.started} />
      <td>{g.lost}</td>
    </tr>
  );
}

export function UtmReport() {
  const { data, isPending, isError } = useQuery(utmQuery);
  const [dimension, setDimension] = useState<Dimension>("utm_campaign");
  const [period, setPeriod] = useState<Period>("30");
  const groups = useMemo(
    () => (data ? buildReport(data.rows, dimension, period) : []),
    [data, dimension, period],
  );
  const sum = totals(groups);
  const untagged = groups.find((g) => g.value === NO_UTM)?.started ?? 0;
  const best = groups
    .filter((g) => g.value !== NO_UTM && g.started >= 3)
    .sort((a, b) => b.completed / b.started - a.completed / a.started)[0];

  return (
    <section id="utm">
      <h2>Funil por campanha (UTM)</h2>
      <p>
        De onde vêm os cadastros e até onde cada campanha leva: etapas do funil, aplicações
        concluídas e o resultado comercial no CRM. As porcentagens são sobre os cadastros iniciados
        de cada linha.
      </p>
      <div className="tools utmtools">
        <label>
          Agrupar por
          <select value={dimension} onChange={(e) => setDimension(e.target.value as Dimension)}>
            {Object.entries(dimensions).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Período do cadastro
          <select value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
            {Object.entries(periods).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {isPending ? (
        <p role="status">Carregando campanhas…</p>
      ) : isError ? (
        <p role="alert">Não foi possível carregar as campanhas.</p>
      ) : (
        <>
          <div className="numbers">
            {(
              [
                ["Cadastros no período", sum.started],
                ["Aplicações concluídas", sum.completed],
                ["Vendas ganhas", sum.won],
                ["Cadastro → venda", pct(sum.won, sum.started)],
              ] as const
            ).map(([label, value]) => (
              <article key={label}>
                <strong>{value}</strong>
                <span>{label}</span>
              </article>
            ))}
          </div>
          {best ? (
            <p className="insight">
              Maior conclusão: <strong>{best.value}</strong>, com{" "}
              {pct(best.completed, best.started)} dos cadastros concluindo a aplicação (
              {best.completed} de {best.started}).
            </p>
          ) : null}
          {sum.started && untagged / sum.started > 0.3 ? (
            <p className="insight warn">
              {pct(untagged, sum.started)} dos cadastros chegaram sem UTM. Nos anúncios da Meta,
              preencha "Parâmetros de URL" com{" "}
              <code>
                utm_source=meta&amp;utm_medium=paid&amp;utm_campaign={"{{campaign.name}}"}
                &amp;utm_term=
                {"{{adset.name}}"}&amp;utm_content={"{{ad.name}}"}
              </code>
            </p>
          ) : null}
          {groups.length ? (
            <div className="sheet utmsheet">
              <table>
                <thead>
                  <tr>
                    <th scope="col">{dimensions[dimension].split(" (")[0]}</th>
                    <th scope="col">Cadastros</th>
                    {stages.slice(1).map((name, i) => (
                      <th scope="col" key={name}>
                        Etapa {i + 2}
                        <small>{name}</small>
                      </th>
                    ))}
                    <th scope="col">Em negociação</th>
                    <th scope="col">Vendas ganhas</th>
                    <th scope="col">Vendas perdidas</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.map((g) => (
                    <Row key={g.value} g={g} />
                  ))}
                </tbody>
                {groups.length > 1 ? (
                  <tfoot>
                    <Row g={sum} total />
                  </tfoot>
                ) : null}
              </table>
            </div>
          ) : (
            <p>Nenhum cadastro neste período.</p>
          )}
          <p className="note">
            A última etapa ({stages[stages.length - 1]}) equivale à aplicação concluída. Vendas vêm
            da coluna do quadro do CRM; mova os contatos por lá para este relatório refletir o
            resultado.
          </p>
        </>
      )}
    </section>
  );
}
