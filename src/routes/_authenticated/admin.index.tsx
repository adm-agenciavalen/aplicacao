import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { AdminError, AdminFrame, AdminNotFound, AdminPending } from "@/components/admin/AdminFrame";
import { leadsQuery } from "@/lib/admin-queries";
import { archiveLeads, hideFromBoard, moveLead } from "@/lib/admin.functions";
import {
  instagram,
  matches,
  payments,
  salesStages,
  services,
  toCsv,
  whatsapp,
  type Lead,
} from "@/lib/crm-model";

interface AdminSearch {
  original?: boolean;
  view?: "sheet";
  service?: string;
  payment?: string;
  registration?: string;
}
const pickText = (value: unknown, allowed: string[]) =>
  typeof value === "string" && allowed.includes(value) ? value : "";

export const Route = createFileRoute("/_authenticated/admin/")({
  validateSearch: (s: Record<string, unknown>): AdminSearch => {
    const out: AdminSearch = {};
    if (s["original"] === true || s["original"] === "1" || s["original"] === 1) out.original = true;
    if (s["view"] === "sheet") out.view = "sheet";
    const service = pickText(s["service"], ["app", "digital", "both"]);
    const payment = pickText(s["payment"], ["card", "pix", "talk", "unknown"]);
    const registration = pickText(s["registration"], ["em andamento", "concluída"]);
    if (service) out.service = service;
    if (payment) out.payment = payment;
    if (registration) out.registration = registration;
    return out;
  },
  loaderDeps: ({ search }) => ({ original: search.original === true }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(leadsQuery(deps.original)),
  head: () => ({
    meta: [
      { title: "CRM comercial | Agência Valen" },
      { name: "description", content: "Funil de vendas da equipe comercial da Agência Valen." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "CRM comercial | Agência Valen" },
      { property: "og:description", content: "Funil de vendas da equipe comercial da Agência Valen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: CrmPage,
});

const laneColors = ["#86a87d", "#7597a0", "#c39d61", "#517a56", "#aa837a"];

function RegistrationTag({ lead }: { lead: Lead }) {
  const complete = lead.status === "concluída";
  return (
    <span className={`registration ${complete ? "complete" : "open"}`}>
      {complete ? "Cadastro concluído" : "Cadastro aberto"}
    </span>
  );
}

function CrmPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const original = search.original === true;
  const view = original || search.view === "sheet" ? "sheet" : "board";
  const service = search.service ?? "";
  const payment = search.payment ?? "";
  const registration = search.registration ?? "";

  const queryClient = useQueryClient();
  const query = leadsQuery(original);
  const { data } = useSuspenseQuery(query);
  const records = data.leads;

  const [status, setStatus] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [overLane, setOverLane] = useState<string | null>(null);
  const dragId = useRef<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const patch = (change: (leads: Lead[]) => Lead[]) =>
    queryClient.setQueryData(query.queryKey, (old) => (old ? { ...old, leads: change(old.leads) } : old));
  const refreshOthers = () => {
    void queryClient.invalidateQueries({ queryKey: ["metrics"] });
    void queryClient.invalidateQueries({ queryKey: leadsQuery(!original).queryKey });
  };

  const moveFn = useServerFn(moveLead);
  const hideFn = useServerFn(hideFromBoard);
  const archiveFn = useServerFn(archiveLeads);

  const move = useMutation({
    mutationFn: (v: { id: string; from: string; to: string }) => moveFn({ data: v }),
    onSuccess: (result, v) => {
      if (result.conflict) {
        void queryClient.invalidateQueries({ queryKey: ["leads"] });
        setStatus("Outro vendedor alterou este contato. Confira a etapa atual.");
        return;
      }
      patch((leads) => leads.map((r) => (r.id === v.id ? { ...r, sales_stage: v.to } : r)));
      refreshOthers();
      setStatus("Contato movido para " + v.to + ".");
    },
    onError: () => setStatus("A alteração não foi confirmada. Atualize o quadro antes de tentar novamente."),
  });
  const hide = useMutation({
    mutationFn: (id: string) => hideFn({ data: { id } }),
    onSuccess: (_, id) => {
      patch((leads) => leads.map((r) => (r.id === id ? { ...r, hidden_from_board: true } : r)));
      refreshOthers();
      setActiveId(null);
      setStatus("Contato excluído do quadro e preservado na planilha.");
    },
    onError: () => setStatus("Não foi possível confirmar a exclusão. Atualize o quadro e tente novamente."),
  });
  const archive = useMutation({
    mutationFn: (ids: string[]) => archiveFn({ data: { ids } }),
    onSuccess: (_, ids) => {
      const removed = new Set(ids);
      patch((leads) => leads.filter((r) => !removed.has(r.id)));
      refreshOthers();
      setSelecting(false);
      setSelected(new Set());
      setStatus("Seleção excluída da planilha principal e das métricas.");
    },
    onError: () => setStatus("Não foi possível confirmar a exclusão. Atualize a página para conferir."),
  });
  const busy = move.isPending || hide.isPending || archive.isPending;

  const active = records.find((r) => r.id === activeId) ?? null;
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (active && !node.open) node.showModal();
    if (!active && node.open) node.close();
  }, [active]);

  function setFilter(key: "service" | "payment" | "registration", value: string) {
    setSelected(new Set());
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const next = { ...prev };
        if (value) next[key] = value;
        else delete next[key];
        return next;
      },
    });
  }
  function setView(next: "board" | "sheet") {
    if (next === "board") {
      setSelecting(false);
      setSelected(new Set());
    }
    void navigate({
      to: ".",
      search: (prev) => {
        const out = { ...prev };
        if (next === "sheet") out.view = "sheet";
        else delete out.view;
        return out;
      },
    });
  }
  function requestMove(id: string, to: string) {
    const r = records.find((x) => x.id === id);
    if (busy || !r || r.sales_stage === to) return;
    move.mutate({ id, from: r.sales_stage, to });
  }
  function toggle(ids: string[], checked: boolean) {
    setSelected((old) => {
      const next = new Set(old);
      for (const id of ids) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }
  function exportCsv() {
    const url = URL.createObjectURL(new Blob([toCsv(records)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = original ? "aplicacoes-valen-original.csv" : "aplicacoes-valen.csv";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  if (!data.admin)
    return (
      <AdminFrame admin={false} email={data.email}>
        {null}
      </AdminFrame>
    );

  const available = view === "board" ? records.filter((r) => !r.hidden_from_board) : records;
  const rows = available.filter((r) => matches(r, service, payment, registration));
  const allChecked = rows.length > 0 && rows.every((r) => selected.has(r.id));

  const board = (
    <div className="board">
      {salesStages.map((stage, i) => {
        const items = rows.filter((r) => r.sales_stage === stage);
        return (
          <section
            key={stage}
            className={`lane ${overLane === stage ? "over" : ""}`}
            style={{ "--accent": laneColors[i] } as CSSProperties}
            onDragOver={(e) => {
              if (!dragId.current) return;
              e.preventDefault();
              setOverLane(stage);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOverLane(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setOverLane(null);
              if (dragId.current) requestMove(dragId.current, stage);
              dragId.current = null;
            }}
          >
            <h3>
              {stage}
              <span>{items.length}</span>
            </h3>
            {items.length ? null : <p className="empty">Nenhum contato nesta etapa.</p>}
            {items.map((r) => (
              <button
                key={r.id}
                type="button"
                className="card"
                draggable
                aria-haspopup="dialog"
                onClick={() => setActiveId(r.id)}
                onDragStart={(e) => {
                  dragId.current = r.id;
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", r.id);
                }}
                onDragEnd={() => {
                  dragId.current = null;
                  setOverLane(null);
                }}
              >
                <span className="name">{r.name || "Contato sem nome"}</span>
                <RegistrationTag lead={r} />
                <span className="tag">{services[r.service] || "Projeto ainda não informado"}</span>
                <small>{payments[r.payment] || "Pagamento ainda não informado"}</small>
              </button>
            ))}
          </section>
        );
      })}
    </div>
  );

  const sheet = (
    <div className="sheet">
      <table>
        <thead>
          <tr>
            <th>
              {selecting ? (
                <>
                  <input
                    type="checkbox"
                    aria-label="Selecionar todos os contatos visíveis"
                    checked={allChecked}
                    ref={(node) => {
                      if (node) node.indeterminate = selected.size > 0 && !allChecked;
                    }}
                    onChange={(e) => toggle(rows.map((r) => r.id), e.target.checked)}
                  />{" "}
                  Todos
                </>
              ) : (
                "Nº"
              )}
            </th>
            {["Nome", "WhatsApp", "E-mail", "Instagram", "Projeto", "Pagamento", "Etapa da venda", "Aplicação"].map(
              (h) => (
                <th key={h}>{h}</th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, index) => {
            const url = whatsapp(r.phone);
            return (
              <tr key={r.id}>
                <td>
                  {selecting ? (
                    <input
                      type="checkbox"
                      aria-label={"Selecionar " + r.name}
                      checked={selected.has(r.id)}
                      onChange={(e) => toggle([r.id], e.target.checked)}
                    />
                  ) : (
                    index + 1
                  )}
                </td>
                <td>
                  <button className="name" onClick={() => setActiveId(r.id)}>
                    {r.name || "Contato sem nome"}
                  </button>
                </td>
                <td>
                  {url ? (
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      {r.phone}
                    </a>
                  ) : (
                    r.phone || "—"
                  )}
                </td>
                <td>{r.email || "—"}</td>
                <td>{r.ig || "—"}</td>
                <td>{services[r.service] || "—"}</td>
                <td>{payments[r.payment] || "—"}</td>
                <td>{r.sales_stage || "—"}</td>
                <td>
                  <RegistrationTag lead={r} />
                </td>
              </tr>
            );
          })}
          {rows.length ? null : (
            <tr>
              <td colSpan={9}>Nenhum contato para os filtros selecionados.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  const row = (label: string, value: string) => (
    <div className="row">
      <strong>{label}</strong>
      <div>{value || "Não informado"}</div>
    </div>
  );
  const waLink = active ? whatsapp(active.phone) : "";
  const igLink = active && !active.noInstagram ? instagram(active.ig) : "";

  return (
    <AdminFrame admin email={data.email}>
      <div className="intro">
        <div>
          <p className="eyebrow">Relacionamento comercial</p>
          <h1>
            {original ? (
              "Planilha original"
            ) : (
              <>
                Funil de <em>vendas.</em>
              </>
            )}
          </h1>
        </div>
        <div className="views" role="group" aria-label="Visualização">
          {original ? (
            <Link to="/admin">Voltar ao CRM</Link>
          ) : (
            <>
              <button aria-pressed={view === "board"} onClick={() => setView("board")}>
                ▥ &nbsp; Quadro
              </button>
              <button aria-pressed={view === "sheet"} onClick={() => setView("sheet")}>
                ▦ &nbsp; Planilha
              </button>
              <Link className="metriclink" to="/admin/metricas">
                Métricas
              </Link>
              <Link className="metriclink" to="/admin/pagina">
                Página comercial
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="tools">
        <label>
          Projeto
          <select value={service} onChange={(e) => setFilter("service", e.target.value)}>
            <option value="">Todos os projetos</option>
            <option value="app">Valen App</option>
            <option value="digital">Valen Digital</option>
            <option value="both">Ambos os projetos</option>
          </select>
        </label>
        <label>
          Forma de pagamento
          <select value={payment} onChange={(e) => setFilter("payment", e.target.value)}>
            <option value="">Todas as preferências</option>
            <option value="card">Cartão de crédito</option>
            <option value="pix">Pix à vista</option>
            <option value="talk">Conversar com especialista</option>
            <option value="unknown">Não informada</option>
          </select>
        </label>
        <label>
          Situação do cadastro
          <select value={registration} onChange={(e) => setFilter("registration", e.target.value)}>
            <option value="">Todos os cadastros</option>
            <option value="em andamento">Cadastro aberto</option>
            <option value="concluída">Cadastro concluído</option>
          </select>
        </label>
        <div className="end">
          <span id="total">
            {rows.length} de {available.length} contatos
          </span>
          <button onClick={exportCsv}>Exportar todos em CSV</button>
        </div>
      </div>
      <p id="status" role="status">
        {status}
      </p>
      {!original && view === "sheet" ? (
        <div id="selectionTools" inert={archive.isPending}>
          {selecting ? (
            <>
              <button
                onClick={() => {
                  setSelecting(false);
                  setSelected(new Set());
                }}
              >
                Cancelar
              </button>
              <button
                id="apply"
                disabled={busy || !selected.size}
                onClick={() => {
                  const ids = [...selected];
                  if (
                    busy ||
                    !ids.length ||
                    !confirm(
                      "Excluir " +
                        ids.length +
                        " contato(s) da planilha principal, do quadro e das métricas? Os dados continuarão na planilha original.",
                    )
                  )
                    return;
                  archive.mutate(ids);
                }}
              >
                Excluir selecionados ({selected.size})
              </button>
            </>
          ) : (
            <button id="choose" onClick={() => setSelecting(true)}>
              Excluir contatos
            </button>
          )}
        </div>
      ) : null}
      <div id="content" inert={archive.isPending}>
        {view === "board" ? board : sheet}
      </div>
      {!original && view === "sheet" ? (
        <p id="originalLink">
          <Link to="/admin" search={{ original: true }}>
            Abrir planilha original (backup)
          </Link>
        </p>
      ) : null}

      <dialog id="details" ref={dialog} onClose={() => setActiveId(null)}>
        <div className="dhead">
          <span className="eyebrow">Ficha comercial</span>
          <button id="close" aria-label="Fechar ficha" onClick={() => setActiveId(null)}>
            ×
          </button>
        </div>
        {active ? (
          <div id="profile">
            <h2>{active.name || "Contato sem nome"}</h2>
            {row("WhatsApp com DDD", active.phone)}
            {row("E-mail", active.email)}
            {row(
              "Instagram",
              active.noInstagram ? "Sem perfil profissional" : active.ig ? "@" + active.ig.replace(/^@/, "") : "",
            )}
            {waLink ? (
              <a className="wa" href={waLink} target="_blank" rel="noopener noreferrer">
                Abrir conversa no WhatsApp
              </a>
            ) : null}
            {igLink ? (
              <a className="wa ig" href={igLink} target="_blank" rel="noopener noreferrer">
                Abrir Instagram
              </a>
            ) : null}
            <h3>Respostas da aplicação</h3>
            {row("Com o que trabalha e o que pensa em criar no digital?", active.model)}
            {row("Experiência com vendas pela internet", active.experience)}
            {row("Objetivos comerciais", active.goals.join("\n"))}
            {row("Projeto de interesse", services[active.service] ?? "")}
            {active.app || ["app", "both"].includes(active.service)
              ? row("Como imagina o aplicativo?", active.app)
              : null}
            {active.digital || ["digital", "both"].includes(active.service)
              ? row("O que deseja transformar em produto digital?", active.digital)
              : null}
            {active.service === "both"
              ? row("Projeto que deseja priorizar", services[active.priority] ?? "")
              : null}
            {row("Preferência de pagamento", payments[active.payment] ?? "")}
            <h3>Acompanhamento</h3>
            {original ? (
              <>
                {row("Etapa da venda", active.sales_stage)}
                {row("Planilha principal", active.archived_at ? "Excluído" : "Ativo")}
              </>
            ) : (
              <label className="move">
                Etapa da venda
                <select
                  value={active.sales_stage}
                  disabled={busy}
                  onChange={(e) => requestMove(active.id, e.target.value)}
                >
                  {salesStages.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <RegistrationTag lead={active} />
            <p className="notice" role="status">
              {status}
            </p>
            {view === "board" ? (
              <button
                className="remove"
                disabled={busy}
                onClick={() => {
                  if (
                    busy ||
                    !confirm("Excluir " + active.name + " do quadro do CRM? O cadastro continuará na planilha.")
                  )
                    return;
                  hide.mutate(active.id);
                }}
              >
                Excluir do quadro
              </button>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </AdminFrame>
  );
}
