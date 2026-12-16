// Vocabulary and small rules of the sales CRM, shared by the panel and the server.

export const salesStages = [
  "Novo contato",
  "Contato iniciado",
  "Em negociação",
  "Venda ganha",
  "Venda perdida",
];
export const services: Record<string, string> = {
  app: "Valen App",
  digital: "Valen Digital",
  both: "Valen App e Valen Digital",
};
export const payments: Record<string, string> = {
  card: "Cartão de crédito",
  pix: "Pix à vista",
  talk: "Conversar com especialista",
};

export interface Lead {
  id: string;
  stage: string;
  status: string;
  created: string;
  updated: string;
  sales_stage: string;
  hidden_from_board: boolean;
  archived_at: string | null;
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

export function whatsapp(phone: string) {
  let n = String(phone || "").replace(/\D/g, "");
  if (n.length === 10 || n.length === 11) n = "55" + n;
  return /^55[1-9]\d\d{8,9}$/.test(n) ? "https://wa.me/" + n : "";
}
export function instagram(handle: string) {
  const name = String(handle || "")
    .trim()
    .replace(/^@/, "");
  return /^[a-z0-9._]{1,30}$/i.test(name) ? "https://instagram.com/" + name : "";
}
/** A contact interested in both projects also appears under each single project filter. */
export function matches(
  r: Pick<Lead, "status" | "service" | "payment">,
  service: string,
  payment: string,
  status = "",
) {
  return (
    (!status || r.status === status) &&
    (!service || r.service === service || (r.service === "both" && service !== "both")) &&
    (!payment || (payment === "unknown" ? !r.payment : r.payment === payment))
  );
}

const csvColumns = [
  "name",
  "email",
  "phone",
  "stage",
  "status",
  "id",
  "created",
  "updated",
  "sales_stage",
  "hidden_from_board",
  "archived_at",
  "model",
  "ig",
  "noInstagram",
  "experience",
  "goals",
  "service",
  "app",
  "digital",
  "priority",
  "payment",
  "source",
] as const;
const utmColumns = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id"];

/** Semicolon CSV for spreadsheets; cells that look like formulas are neutralised. */
export function toCsv(records: Lead[]) {
  const cell = (v: unknown) => {
    let s = Array.isArray(v) ? v.join(",") : String(v ?? "");
    if (/^\s*[=+@-]|^[\t\r\n]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  const lines = [
    [...csvColumns, ...utmColumns].map(cell).join(";"),
    ...records.map((r) =>
      [...csvColumns.map((k) => r[k]), ...utmColumns.map((k) => r.utm[k])].map(cell).join(";"),
    ),
  ];
  return "\uFEFF" + lines.join("\r\n");
}
