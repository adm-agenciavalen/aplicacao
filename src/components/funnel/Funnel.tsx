import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import appImage from "@/assets/valen-app.webp.asset.json";
import digitalImage from "@/assets/valen-digital.webp.asset.json";
import logoImage from "@/assets/valen-logo.webp.asset.json";
import {
  config,
  emptyData,
  errors,
  experience,
  goals,
  group,
  isStep,
  legacyFinalSteps,
  isUtmKey,
  route,
  stages,
  type FunnelData,
  type IconName,
  type ProductKey,
  type Step,
} from "@/lib/catalog";
import { recordView, saveApplication } from "@/lib/funnel.functions";
import { metaContext } from "@/lib/meta-pixel";

const DRAFT = "valen_application";
const SEQUENCE = "valen_view_sequence";
const METRICS = "valen_metrics";
const currentChoice = () => {
  try {
    return localStorage.getItem(METRICS);
  } catch {
    return null;
  }
};

const paths: Record<IconName, string> = {
  user: "M19 21v-2a7 7 0 0 0-14 0v2 M15 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  phone: "M7 3l3 5-2 2c1 3 3 5 6 6l2-2 5 3c-1 5-4 5-7 4C7 18 3 12 3 7c0-2 1-3 4-4",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3",
  award: "M17 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0 M8 12l-2 9 6-3 6 3-2-9",
  users: "M14 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M3 20v-2c0-7 15-7 15 0v2 M17 4c4 0 5 6 1 7 M20 15l2 4",
  trend: "M3 18l6-6 4 3 8-10 M15 5h6v6",
  book: "M3 5q6-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1z M12 6v14",
  spark: "M12 2l2.8 7L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-3z",
  layers: "M2 8l10-5 10 5-10 5z M3 13l9 5 9-5 M3 17l9 5 9-5",
  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M2 12h20 M12 2c-6 6-6 14 0 20 6-6 6-14 0-20",
};
const productImages: Record<ProductKey, string> = { app: appImage.url, digital: digitalImage.url };

function Icon({ name }: { name: IconName }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
const Kicker = ({ children }: { children: ReactNode }) => <div className="kicker">{children}</div>;

interface Draft {
  d: FunnelData;
  step: Step;
  id: string;
  key: string;
}
type ChoiceField = "experience" | "goals" | "service";

const maskPhone = (value: string) => {
  const s = value.replace(/\D/g, "").slice(0, 11);
  if (s.length <= 2) return s;
  return `(${s.slice(0, 2)}) ${s.slice(2).replace(s.length > 10 ? /^(\d{5})(\d+)/ : /^(\d{4})(\d+)/, "$1-$2")}`;
};

export function Funnel() {
  const [draft, setDraft] = useState<Draft>({ d: emptyData(), step: "start", id: "", key: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [analyticsOn, setAnalyticsOn] = useState(false);
  const [modal, setModal] = useState<"help" | "privacy">("help");
  const dialog = useRef<HTMLDialogElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const current = useRef(draft);
  const analytics = useRef(false);
  const moved = useRef(false);
  const save = useServerFn(saveApplication);
  const sendView = useServerFn(recordView);

  const { d, step } = draft;

  function commit(next: Draft, persist = true) {
    current.current = next;
    setDraft(next);
    if (persist)
      try {
        sessionStorage.setItem(DRAFT, JSON.stringify(next));
      } catch {
        /* storage unavailable: the draft just won't survive a reload */
      }
  }
  const setData = (patch: Partial<FunnelData>) =>
    commit({ ...current.current, d: { ...current.current.d, ...patch } });

  // Events carry the stage and categorical choices only: never contact data or open answers.
  function track(event: string, props: Record<string, string> = {}) {
    if (!analytics.current) return;
    const stage = current.current.step;
    const w = window as unknown as { dataLayer?: unknown[] };
    (w.dataLayer ??= []).push({ event: "valen_" + event, stage, ...props });
    window.dispatchEvent(
      new CustomEvent("valen:analytics", { detail: { event, stage, ...props } }),
    );
  }
  function measure() {
    if (!analytics.current) return;
    const { id, step: at } = current.current;
    let sequence = 0;
    try {
      sequence = (Number(sessionStorage.getItem(SEQUENCE)) || 0) + 1;
      sessionStorage.setItem(SEQUENCE, String(sequence));
    } catch {
      sequence = Date.now() % 1e9;
    }
    sendView({ data: { visit: id, step: at, sequence, consent: true } }).catch(() => {});
    track("step_view", { question: at });
  }

  // Browser-only start: restore the tab's draft, read campaign parameters and the metrics choice.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const utm = Object.fromEntries([...params].filter(([k]) => isUtmKey(k)));
    let referrer = "";
    try {
      referrer = document.referrer ? new URL(document.referrer).hostname : "";
    } catch {
      referrer = "";
    }
    let next: Draft = {
      d: { ...emptyData(), utm, source: params.get("utm_source") || referrer || "direto" },
      step: "start",
      id: crypto.randomUUID(),
      key: crypto.randomUUID(),
    };
    let choice: string | null = null;
    try {
      const old: unknown = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
      if (old && typeof old === "object") {
        const o = old as Partial<Draft>;
        if (
          isStep(o.step) &&
          o.step !== "done" &&
          o.d &&
          typeof o.id === "string" &&
          typeof o.key === "string"
        )
          next = {
            d: { ...emptyData(), ...o.d },
            step: legacyFinalSteps.includes(o.step) ? "service" : o.step,
            id: o.id,
            key: o.key,
          };
      }
      choice = localStorage.getItem(METRICS);
    } catch {
      /* keep the fresh application */
    }
    // A solution button on the commercial page pre-selects that project; it can still be changed.
    let interest = params.get("interesse") ?? "";
    try {
      interest ||= sessionStorage.getItem("valen_interest") ?? "";
    } catch {
      /* no saved interest */
    }
    if ((interest === "app" || interest === "digital") && !next.d.service)
      next = { ...next, d: { ...next.d, service: interest } };
    analytics.current = choice === "yes";
    setAnalyticsOn(choice === "yes");
    commit(next, false);
    track("view");
    measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After moving between screens, bring the new title into view and focus.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    window.scrollTo(0, 0);
    const h = view.current?.querySelector("h1");
    if (h) {
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
  }, [step]);

  function go(next: Step) {
    setError("");
    moved.current = true;
    commit({ ...current.current, step: next }, next !== "done");
    measure();
    if (next === "done")
      try {
        sessionStorage.removeItem(DRAFT);
      } catch {
        /* nothing to clear */
      }
  }

  function setPreference(value: boolean) {
    analytics.current = value;
    setAnalyticsOn(value);
    try {
      localStorage.setItem(METRICS, value ? "yes" : "no");
    } catch {
      /* the choice lasts for this visit only */
    }
    if (value) {
      track("view");
      measure();
    }
  }

  function pick(field: ChoiceField, value: string) {
    if (busy) return;
    setError("");
    const data = current.current.d;
    if (field === "goals") {
      setData({
        goals: data.goals.includes(value)
          ? data.goals.filter((g) => g !== value)
          : [...data.goals, value],
      });
      return;
    }
    const patch: Partial<FunnelData> = { [field]: value };
    if (field === "service" && data.service !== value)
      Object.assign(patch, { priority: "", payment: "" });
    setData(patch);
    if (field === "service") track("service_selected", { selection: value });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const { d: data, step: at, id, key } = current.current;
    const message = errors(at, data);
    if (message) {
      setError(message);
      return;
    }
    if (!id) return;
    const steps = route(data.service);
    const next = steps[steps.indexOf(at) + 1];
    if (!next) return;
    setBusy(true);
    setError("Salvando…");
    try {
      const result = await Promise.race([
        save({
          data: { id, key, stage: at, data: { ...data }, meta: metaContext(currentChoice()) },
        }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 20000)),
      ]);
      if (!result.ok || (next === "done" && result.status !== "concluída"))
        throw new Error(result.message);
      if (at === "start") {
        track("application_start");
        track("contact_captured", { event_id: `${id}.lead` });
      }
      track("step_completed");
      if (next === "done") track("application_completed", { event_id: `${id}.complete` });
      go(next);
    } catch {
      setError("Não conseguimos salvar suas respostas. Verifique a conexão e tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  function back() {
    if (busy) return;
    const steps = route(current.current.d.service);
    const previous = steps[steps.indexOf(current.current.step) - 1];
    if (previous) go(previous);
  }
  function openModal(type: "help" | "privacy") {
    setModal(type);
    dialog.current?.showModal();
  }

  const first = d.name.trim().split(/\s/)[0] ?? "";
  const n = group[step];

  const choice = (
    field: ChoiceField,
    value: string,
    title: string,
    detail = "",
    icon?: IconName,
  ) => {
    const picked = field === "goals" ? d.goals.includes(value) : d[field] === value;
    return (
      <button
        key={value}
        type="button"
        className={`choice ${picked ? "picked" : ""}`}
        aria-pressed={picked}
        onClick={() => pick(field, value)}
      >
        {icon ? <Icon name={icon} /> : null}
        <span>
          <strong>{title}</strong>
          {detail ? <small>{detail}</small> : null}
        </span>
        <span className="mark">{picked ? "✓" : ""}</span>
      </button>
    );
  };

  const textarea = (name: "model" | "app" | "digital", prompt: string, placeholder: string) => (
    <label className="field">
      {prompt}
      <textarea
        name={name}
        maxLength={3000}
        required
        placeholder={placeholder}
        value={d[name]}
        onChange={(e) => setData({ [name]: e.target.value })}
      />
    </label>
  );

  const field = (
    name: "name" | "email" | "phone",
    label: string,
    placeholder: string,
    icon: IconName,
    type: string,
    auto: string,
  ) => (
    <label className={`field ${name === "name" ? "full" : ""}`}>
      {label}
      <span className="inputwrap">
        <Icon name={icon} />
        <input
          name={name}
          type={type}
          autoComplete={auto}
          maxLength={name === "phone" ? 15 : 180}
          placeholder={placeholder}
          value={d[name]}
          onChange={(e) =>
            setData({ [name]: name === "phone" ? maskPhone(e.target.value) : e.target.value })
          }
          required
        />
      </span>
    </label>
  );

  const product = (key: ProductKey) => {
    const p = config.products[key];
    return (
      <article className="product" key={key}>
        <img
          src={productImages[key]}
          alt={`Mockup ilustrativo de ${p.name}`}
          width={1280}
          height={853}
          loading="lazy"
        />
        <div className="inside">
          <Kicker>{p.name}</Kicker>
          <h2>{p.title}</h2>
          <p className="detail">{p.description}</p>
          <ul>
            {p.items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          {choice("service", key, p.action)}
        </div>
      </article>
    );
  };

  function intro() {
    return (
      <section className="intake">
        <aside>
          <Kicker>Seu contato</Kicker>
          <h1>
            Inicie sua <em>aplicação.</em>
          </h1>
          <p>
            Desenvolvemos esta aplicação para conhecer seu momento atual, entender seus objetivos e
            identificar como podemos ajudar você a construir ou expandir seu negócio digital.
          </p>
        </aside>
        <form onSubmit={submit} noValidate inert={busy}>
          <p style={{ marginBottom: 14 }}>Preencha seus dados abaixo para iniciar sua aplicação.</p>
          <div className="fields">
            {field("name", "Nome completo", "Seu nome e sobrenome", "user", "text", "name")}
            {field("email", "Melhor e-mail", "voce@exemplo.com", "mail", "email", "email")}
            {field("phone", "WhatsApp com DDD", "(00) 00000-0000", "phone", "tel", "tel-national")}
          </div>
          <p className="error" role="alert">
            {error}
          </p>
          <button className="button formcta">Iniciar minha aplicação</button>
          <div className="privacyline">
            <Icon name="lock" />
            <span>
              Usamos seus dados para avaliar o projeto, entrar em contato e, de forma criptografada,
              medir nossos anúncios na Meta.{" "}
              <button type="button" className="link" onClick={() => openModal("privacy")}>
                Política de privacidade
              </button>
            </span>
          </div>
        </form>
      </section>
    );
  }

  function done() {
    return (
      <section className="panel">
        <span className="success">✓</span>
        <Kicker>Aplicação recebida</Kicker>
        <h1>
          Parabéns, <em>{first}!</em> Ótima escolha.
        </h1>
        <p className="block">
          Todo grande negócio começa com uma ideia. Mas é a estrutura por trás dela que permite
          transformar seu potencial em realidade.
        </p>
        <p>
          É exatamente para isso que a Valen existe: unir estratégia, tecnologia e execução para
          tirar seu projeto do papel.
        </p>
        {goals
          .filter(([g]) => d.goals.includes(g))
          .map((g) => (
            <p className="block" key={g[0]}>
              {g[2]}
            </p>
          ))}
        {config.testimonials.length ? (
          <>
            <h2>Conheça quem já deu esse passo.</h2>
            {config.testimonials.map((t) => (
              <blockquote key={t.author + t.text}>
                {t.text} — {t.author}
                {t.image ? (
                  <img
                    style={{ display: "block", maxWidth: "100%" }}
                    src={t.image}
                    alt="Depoimento autorizado"
                    loading="lazy"
                  />
                ) : null}
                {t.video ? (
                  <video style={{ maxWidth: "100%" }} controls preload="none" src={t.video} />
                ) : null}
              </blockquote>
            ))}
          </>
        ) : null}
        <h2 className="subhead">
          Você deu um importante passo em direção à construção do seu negócio digital.
        </h2>
        <p>
          Recebemos sua aplicação
          {d.service === "both"
            ? " para as duas soluções"
            : d.service === "app" || d.service === "digital"
              ? ` para o ${config.products[d.service].name}`
              : ""}{" "}
          e nossa equipe já vai analisar as informações que você compartilhou conosco.
        </p>
        <p className="block">
          Na conversa com a gente, você vai poder contar os detalhes da sua ideia, e nós vamos
          mostrar como a VALEN AGÊNCIA pode transformá-la em um negócio digital estruturado.
        </p>
        <p>
          Nas próximas 24h nossa equipe entrará em contato com você pelo WhatsApp informado para
          conversar sobre os próximos passos.
        </p>
        <p className="block">
          Estamos felizes com a possibilidade de construir essa história com você.
        </p>
        <strong>Equipe VALEN AGÊNCIA.</strong>
        {/^\d{12,13}$/.test(config.whatsapp) ? (
          <p className="block">
            <a
              className="button"
              href={`https://wa.me/${config.whatsapp}`}
              target="_blank"
              rel="noopener"
              onClick={() => track("whatsapp_click")}
            >
              Falar com a equipe Valen
            </a>
          </p>
        ) : null}
      </section>
    );
  }

  function screen() {
    let title: ReactNode = null;
    let sub: ReactNode = null;
    let content: ReactNode = null;
    let action = "Continuar";
    let style = "";
    switch (step) {
      case "model":
        title = (
          <>
            Legal, <em>{first}!</em> Vamos conhecer um pouco mais sobre você?
          </>
        );
        content = textarea(
          "model",
          "Qual é seu modelo de negócio atual, com o que você trabalha e o que gostaria de vender no mercado digital?",
          "Conte um pouco sobre você, seu negócio, sua expertise e o que deseja construir…",
        );
        break;
      case "ig":
        title = "Queremos conhecer melhor o seu trabalho.";
        content = (
          <>
            <label className="field">
              Qual é seu perfil profissional ou comercial no Instagram?
              <input
                name="ig"
                placeholder="@seuinstagram"
                maxLength={31}
                value={d.ig}
                disabled={d.noInstagram}
                onChange={(e) => setData({ ig: e.target.value })}
              />
            </label>
            <label className="check">
              <input
                type="checkbox"
                name="noInstagram"
                checked={d.noInstagram}
                onChange={(e) =>
                  setData(e.target.checked ? { noInstagram: true, ig: "" } : { noInstagram: false })
                }
              />{" "}
              Não possuo um perfil profissional no Instagram.
            </label>
            <small>Este campo é opcional.</small>
          </>
        );
        break;
      case "experience":
        title = "Em qual momento da sua jornada digital você está atualmente?";
        content = (
          <div className="options">{experience.map((x) => choice("experience", x, x))}</div>
        );
        break;
      case "goals":
        title = (
          <>
            <em>{first},</em> o que você deseja conquistar com a VALEN AGÊNCIA?
          </>
        );
        sub = "Selecione os objetivos que mais fazem sentido para você.";
        content = (
          <div className="options grid">
            {goals.map(([x, y, , icon]) => choice("goals", x, x, y, icon))}
          </div>
        );
        break;
      case "service":
        title = (
          <>
            <em>{first},</em> o que mais chamou sua atenção na VALEN AGÊNCIA?
          </>
        );
        sub =
          "Conheça nossas soluções e selecione aquela que mais se conecta com seus objetivos no mercado digital.";
        style = "wide";
        content = (
          <>
            <div className="products">
              {product("app")}
              {product("digital")}
            </div>
            <div className="tall">
              {choice("service", "both", "Tenho interesse nas duas soluções.")}
            </div>
          </>
        );
        break;
      case "app":
      case "digital":
        title = (
          <>
            Excelente, <em>{first}!</em> Agora queremos{" "}
            {step === "app"
              ? "entender melhor o aplicativo que você deseja construir."
              : "conhecer melhor o potencial do seu projeto digital."}
          </>
        );
        sub =
          "Quanto mais detalhes você compartilhar, melhor nossa equipe poderá compreender o projeto.";
        content = textarea(
          step,
          step === "app"
            ? "Você já possui uma ideia definida para seu aplicativo? Conte-nos como ele funcionaria, quem seria seu público e qual problema gostaria de solucionar."
            : "Qual conhecimento, habilidade ou oportunidade você gostaria de transformar em um produto digital? Conte-nos um pouco mais sobre sua ideia.",
          "Escreva sua ideia aqui…",
        );
        break;
      default:
        break;
    }
    return (
      <section className={`panel ${style}`} key={step}>
        <Kicker>{stages[n]}</Kicker>
        <h1>{title}</h1>
        {sub ? <p className="sub">{sub}</p> : null}
        <form onSubmit={submit} noValidate inert={busy}>
          <div className="qcontent">{content}</div>
          <p className="error" role="alert">
            {error}
          </p>
          <div className="actions">
            <button type="button" className="back" onClick={back}>
              Voltar
            </button>
            <button className="button">{action}</button>
          </div>
        </form>
      </section>
    );
  }

  return (
    <div className="valen-app">
      <header>
        <div className="wrap nav">
          <img src={logoImage.url} alt="Agência Valen" className="brand" width={460} height={123} />
          <div className="navright">
            <span className="appname">Aplicação comercial</span>
            <button
              className="help"
              aria-label="Ajuda sobre a aplicação"
              onClick={() => openModal("help")}
            >
              ?
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="progress">
          <span id="progressText">
            <b>Etapa 0{n + 1}</b> / 0{stages.length} &nbsp; · &nbsp; {stages[n]}
          </span>
          <div id="bars" aria-hidden="true">
            {stages.map((name, i) => (
              <i key={name} className={i <= n ? "on" : ""} />
            ))}
          </div>
        </div>
        <div id="view" ref={view} aria-live="polite">
          {step === "start" ? intro() : step === "done" ? done() : screen()}
        </div>
      </main>
      <footer className="wrap">
        <Link to="/privacidade">Aviso de privacidade</Link>
        <button onClick={() => openModal("privacy")}>Privacidade e preferências</button>
      </footer>
      <dialog ref={dialog}>
        <button id="close" aria-label="Fechar" onClick={() => dialog.current?.close()}>
          ×
        </button>
        {modal === "help" ? (
          <div>
            <h2>Sobre a aplicação</h2>
            <p>
              Você vai apresentar seu negócio e escolher uma solução para conversar com nossa
              equipe. Use Voltar para rever suas respostas.
            </p>
            <p>Finalizar a aplicação solicita uma conversa com a equipe Valen.</p>
          </div>
        ) : (
          <div>
            <h2>Privacidade</h2>
            <p>
              A Agência Valen registra os dados de contato e as respostas ao avançar em cada etapa
              para avaliar o projeto, acompanhar aplicações em andamento e conversar pelo WhatsApp
              informado.
            </p>
            <p>
              Registramos a origem da visita e os parâmetros de campanha associados à aplicação.
              Você pode solicitar acesso, correção ou exclusão dos dados pelo e-mail{" "}
              <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>.
            </p>
            <p>
              <Link to="/privacidade">Ler a política completa</Link>
            </p>
            <label className="check">
              <input
                type="checkbox"
                checked={analyticsOn}
                onChange={(e) => setPreference(e.target.checked)}
              />{" "}
              Permitir métricas opcionais de navegação
            </label>
          </div>
        )}
      </dialog>
    </div>
  );
}
