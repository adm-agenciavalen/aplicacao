import { createFileRoute } from "@tanstack/react-router";

import { Funnel } from "@/components/funnel/Funnel";

const title = "Aplicação | Agência Valen";
const description =
  "Inicie sua aplicação na Agência Valen e transforme seu conhecimento em um negócio digital estruturado, com aplicativo próprio ou produtos digitais.";

// No og:image here, so hosting can supply the project's social preview.
export const Route = createFileRoute("/aplicacao")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { name: "theme-color", content: "#17251D" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Funnel,
});
