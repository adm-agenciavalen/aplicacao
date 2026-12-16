// Official catalogue of the Valen application funnel: products, prices, steps and validation.
// Shared by the funnel screens and the server, so both apply the same rules.

export type Step =
  | "start"
  | "model"
  | "ig"
  | "experience"
  | "goals"
  | "service"
  | "app"
  | "digital"
  | "proof"
  | "offer"
  | "done";
export type ProductKey = "app" | "digital";
export type IconName =
  | "user"
  | "mail"
  | "phone"
  | "lock"
  | "award"
  | "users"
  | "trend"
  | "book"
  | "spark"
  | "layers"
  | "globe";

export interface Product {
  name: string;
  title: string;
  image: ProductKey;
  action: string;
  description: string;
  items: string[];
  original: number;
  cash: number;
  parts: number;
  installment: number;
}
export interface Testimonial {
  text: string;
  author: string;
  image?: string;
  video?: string;
}
export interface CaseStudy {
  contexto: string;
  investimento: string;
  resultado: string;
  periodo: string;
}

export interface FunnelData {
  name: string;
  email: string;
  phone: string;
  model: string;
  ig: string;
  noInstagram: boolean;
  experience: string;
  goals: string[];
  service: string;
  app: string;
  digital: string;
  priority: string;
  payment: string;
  source: string;
  utm: Record<string, string>;
}

export const emptyData = (): FunnelData => ({
  name: "",
  email: "",
  phone: "",
  model: "",
  ig: "",
  noInstagram: false,
  experience: "",
  goals: [],
  service: "",
  app: "",
  digital: "",
  priority: "",
  payment: "",
  source: "direto",
  utm: {},
});

export const config: {
  whatsapp: string;
  contactEmail: string;
  testimonials: Testimonial[];
  caseStudy: CaseStudy | null;
  products: Record<ProductKey, Product>;
} = {
  // Commercial WhatsApp with country code 55 and area code, digits only. Empty hides the button.
  whatsapp: "",
  contactEmail: "admagenciavalen@gmail.com",
  // Only approved customer material. Both blocks stay hidden while empty.
  testimonials: [],
  caseStudy: null,
  products: {
    app: {
      name: "Projeto Valen App",
      title: "Tenha seu próprio aplicativo.",
      image: "app",
      action: "Quero criar meu aplicativo",
      description:
        "Transforme sua ideia, conhecimento ou oportunidade em um aplicativo próprio, com uma estrutura preparada para comercialização.",
      items: [
        "Estruturação e desenvolvimento do aplicativo",
        "Página de vendas",
        "6 criativos estratégicos",
        "Configuração de anúncios",
      ],
      original: 3999,
      cash: 2999,
      parts: 12,
      installment: 297,
    },
    digital: {
      name: "Projeto Valen Digital",
      title: "Tenha seu próprio negócio digital.",
      image: "digital",
      action: "Quero construir meu negócio digital",
      description:
        "Transforme seu conhecimento e suas habilidades em produtos digitais, com uma estrutura completa de aquisição de clientes e geração de vendas.",
      items: [
        "Pesquisa de mercado",
        "Sugestões de temas estratégicos para a esteira de produtos",
        "Desenvolvimento e diagramação de 7 e-books",
        "Cadastro na plataforma",
        "Criação da oferta e copy de vendas",
        "Página de vendas",
        "6 Criativos para anúncios",
        "Configuração dos anúncios",
      ],
      original: 3999,
      cash: 2999,
      parts: 12,
      installment: 297,
    },
  },
};

// [title, short description, message shown on the strategy screen, icon]
export const goals: [string, string, string, IconName][] = [
  [
    "Aquisição de novos clientes",
    "Atrair mais pessoas para meu negócio atual.",
    "Imagine ter uma estrutura digital trabalhando para atrair novos clientes para o seu negócio, mesmo durante seus atendimentos.",
    "users",
  ],
  [
    "Aumentar minhas vendas",
    "Criar novos canais de geração de receita.",
    "Uma página de vendas e anúncios criam novos caminhos para apresentar sua oferta a quem precisa dela.",
    "trend",
  ],
  [
    "Monetizar meu conhecimento",
    "Transformar minha expertise em produtos digitais.",
    "Seu conhecimento pode se tornar um produto que você vende sem depender exclusivamente da sua disponibilidade.",
    "book",
  ],
  [
    "Criar um novo negócio digital",
    "Transformar uma ideia ou oportunidade em negócio.",
    "A Valen reúne estratégia, tecnologia e execução para construir essa estrutura com você.",
    "spark",
  ],
  [
    "Automatizar minhas vendas",
    "Reduzir a dependência do atendimento comercial manual.",
    "Uma oferta bem apresentada pode responder às primeiras dúvidas dos compradores enquanto você cuida da operação.",
    "layers",
  ],
  [
    "Escalar meu negócio atual",
    "Expandir minha operação e alcançar novos mercados.",
    "Sua oferta digital pode chegar a novos mercados e ampliar o alcance da sua operação.",
    "globe",
  ],
];

export const experience = [
  "Nunca vendi pela internet, mas quero começar.",
  "Já vendi pela internet, mas não vendo atualmente.",
  "Já vendo produtos ou serviços pela internet.",
  "Já possuo um negócio digital e quero escalar minhas vendas.",
];

export const stages = [
  "Boas-vindas",
  "Seu perfil",
  "Soluções",
  "Seu projeto",
  "Estratégia e conclusão",
];

export const group: Record<Step, number> = {
  start: 0,
  model: 1,
  ig: 1,
  experience: 1,
  goals: 1,
  service: 2,
  app: 3,
  digital: 3,
  proof: 4,
  offer: 4, // Legacy drafts and historical records only; never an active screen.
  done: 4,
};

export const allSteps = Object.keys(group) as Step[];
export const isStep = (value: unknown): value is Step =>
  typeof value === "string" && (allSteps as string[]).includes(value);

/**
 * The screens a visitor goes through. Choosing the solution completes the application; the old
 * project questions (`app`, `digital`) stay only to read historical records and drafts.
 */
export function route(_service?: string | null): Step[] {
  return ["start", "model", "ig", "experience", "goals", "service", "done"];
}

/** Legacy steps that came after the solution choice; drafts stopped there resume at `service`. */
export const legacyFinalSteps: readonly Step[] = ["app", "digital", "proof", "offer"];

export const applicationStatus = (step: Step, _service?: string) =>
  step === "service" || legacyFinalSteps.includes(step) ? "concluída" : "em andamento";

export const money = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Returns the message that blocks a step, or an empty string when it may advance. */
export function errors(step: Step, d: Partial<FunnelData>): string {
  const valid = (s: unknown) => typeof s === "string" && s.trim().length > 0;
  if (step === "start") {
    if (!valid(d.name) || (d.name ?? "").trim().split(/\s+/).length < 2)
      return "Informe seu nome e sobrenome.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || "")) return "Informe um e-mail válido.";
    if (!/^\([1-9]\d\) \d{4,5}-\d{4}$/.test(d.phone || "")) return "Informe seu WhatsApp com DDD.";
  }
  if ((step === "model" || step === "app" || step === "digital") && !valid(d[step]))
    return "Conte um pouco sobre seu projeto para continuar.";
  if (step === "ig" && d.ig && !/^@?[\w.]{1,30}$/.test(d.ig))
    return "Confira o nome de usuário do Instagram.";
  if (step === "experience" && !experience.includes(d.experience ?? ""))
    return "Selecione o seu momento atual.";
  if (
    step === "goals" &&
    (!Array.isArray(d.goals) ||
      !d.goals.length ||
      !d.goals.every((g) => goals.some((x) => x[0] === g)))
  )
    return "Selecione pelo menos um objetivo.";
  if (step === "service" && !["both", "app", "digital"].includes(d.service ?? ""))
    return "Selecione uma solução.";
  return "";
}

const textKeys = [
  "name",
  "email",
  "phone",
  "model",
  "ig",
  "experience",
  "service",
  "app",
  "digital",
  "priority",
  "payment",
  "source",
] as const;
const longKeys: readonly string[] = ["app", "digital", "model"];
const utmKey = /^utm_(source|medium|campaign|content|term|id)$/;

/** Keeps only the known answers, trimmed and capped, before anything is stored. */
export function sanitize(data: Record<string, unknown>): Partial<FunnelData> {
  const d: Partial<FunnelData> = {};
  for (const k of textKeys) {
    const value = data[k];
    if (typeof value === "string") d[k] = value.trim().slice(0, longKeys.includes(k) ? 3000 : 256);
  }
  d.noInstagram = data["noInstagram"] === true;
  const rawGoals = data["goals"];
  d.goals = Array.isArray(rawGoals)
    ? [
        ...new Set(rawGoals.filter((x): x is string => typeof x === "string" && x.length < 80)),
      ].slice(0, 6)
    : [];
  const rawUtm = data["utm"];
  d.utm = Object.fromEntries(
    Object.entries(rawUtm && typeof rawUtm === "object" ? rawUtm : {})
      .filter(
        (entry): entry is [string, string] => utmKey.test(entry[0]) && typeof entry[1] === "string",
      )
      .map(([k, v]) => [k, v.slice(0, 180)]),
  );
  if (d.service === "app") delete d.digital;
  if (d.service === "digital") delete d.app;
  if (d.service !== "both") delete d.priority;
  return d;
}

export const isUtmKey = (key: string) => utmKey.test(key);
