import testimonial1 from "@/assets/valen-depoimento-1.webp.asset.json";
import testimonialSmall1 from "@/assets/valen-depoimento-1-640.webp.asset.json";
import testimonial2 from "@/assets/valen-depoimento-2.webp.asset.json";
import testimonialSmall2 from "@/assets/valen-depoimento-2-640.webp.asset.json";
import testimonial3 from "@/assets/valen-depoimento-3.webp.asset.json";
import testimonialSmall3 from "@/assets/valen-depoimento-3-640.webp.asset.json";
import testimonial4 from "@/assets/valen-depoimento-4.webp.asset.json";
import testimonialSmall4 from "@/assets/valen-depoimento-4-640.webp.asset.json";
import testimonial5 from "@/assets/valen-depoimento-5.webp.asset.json";
import testimonialSmall5 from "@/assets/valen-depoimento-5-640.webp.asset.json";
import testimonial6 from "@/assets/valen-depoimento-6.webp.asset.json";
import testimonialSmall6 from "@/assets/valen-depoimento-6-640.webp.asset.json";

// All copy, numbers and editable material of the commercial page (/). Edit here; the screens only render it.

export type Interest = "digital" | "app";

export const landing = {
  seo: {
    title: "VALEN AGÊNCIA | Implementação de Negócios Digitais",
    description:
      "A Valen desenvolve funis de e-books e aplicativos com estruturas digitais preparadas para aquisição de clientes e vendas. Conheça nossas soluções e inicie sua aplicação.",
  },
  hero: {
    kicker: ["Estratégia", "Tecnologia", "Execução"],
    headline:
      "Descubra como construir um negócio digital do zero, com produtos e estruturas prontas para atrair clientes e gerar vendas",
    highlight: "todos os dias.",
    sub: "Da pesquisa de mercado à criação do produto, páginas, ofertas, criativos e funis de vendas: tenha uma estrutura digital desenvolvida estrategicamente para conquistar clientes e gerar faturamento em apenas 14 dias.",
    videoCover: ["Conheça a solução completa da Valen para o seu", "negócio digital."],
    cta: "Quero minha estrutura digital",
    micro: "Inicie sua aplicação para que nossa equipe possa conhecer seu projeto.",
    deadlineNote:
      "O prazo de 14 dias refere-se à implementação da estrutura contratada, conforme condições e escopo acordados, e não a uma garantia de vendas.",
  },
  // Authority indicators: confirm with the agency before changing.
  authority: {
    title: "Uma metodologia construída na prática.",
    items: [
      {
        icon: "calendar",
        number: "+8 anos",
        label: "Desenvolvendo e aperfeiçoando estratégias digitais.",
      },
      {
        icon: "users",
        number: "+213 mil alunos",
        label: "Alcançados ao longo da nossa trajetória no digital.",
      },
      {
        icon: "trend",
        number: "R$ 25 milhões",
        label: "Em faturamento gerado ao longo dessa trajetória.",
      },
    ],
  },
  awareness: {
    headline: [
      "Você não precisa passar meses tentando descobrir como construir um",
      "negócio digital.",
    ],
    lead: "Existe uma estrutura por trás dos negócios digitais que vendem.",
    parts: [
      "Pesquisa de mercado",
      "Desenvolvimento de produtos",
      "Posicionamento",
      "Criação de ofertas",
      "Páginas de vendas",
      "Tecnologia",
      "Criativos",
      "Estratégias de aquisição de clientes",
    ],
    text: [
      "Tentar dominar todas essas etapas sozinho pode consumir meses do seu tempo.",
      "E foi exatamente dessa necessidade que a Valen surgiu.",
      "Para que profissionais, especialistas e empreendedores possam transformar seus conhecimentos, habilidades e oportunidades em negócios digitais sem precisar dominar todas as etapas técnicas do processo.",
    ],
    quote: [
      "Enquanto você foca naquilo que sabe fazer de melhor,",
      "nossa equipe cuida da estrutura.",
    ],
  },
  story: {
    kicker: "Nossa experiência, seu próximo negócio",
    headline: "Somos a equipe certa para ajudar você a colocar seu projeto no ar.",
    intro: "A Valen nasceu de mais de 8 anos de experiência na construção de negócios digitais.",
    text: [
      "Sob a liderança de Jéssica Chamorro, que acumula mais de R$ 25 milhões em ganhos no digital e mais de 213 mil alunos, reunimos estratégia, tecnologia e execução em uma única solução.",
      "Agora, colocamos essa experiência à disposição do seu negócio.",
    ],
    quote: ["Você entra com a ideia.", "Nós cuidamos da implementação."],
    // Official mockup supplied by the agency: use the file as is, never redraw it or change its numbers.
    alt: "Dois notebooks com os painéis de resultados de Jéssica Chamorro e os indicadores: mais de R$ 25 milhões em vendas no digital e mais de 213 mil alunos",
  },
  solutions: {
    headline: ["Dois caminhos. Um mesmo objetivo:", "transformar seu potencial em negócio."],
    sub: "Conheça as soluções que desenvolvemos para quem deseja construir ou expandir sua presença no mercado digital.",
    items: [
      {
        key: "digital" as Interest,
        name: "Projeto Valen Digital",
        headline: "Transforme seu conhecimento em um negócio digital.",
        sub: "Criamos seus e-books e entregamos toda a estrutura de vendas pronta para você começar a vender no digital.",
        deliverables: [
          "Pesquisa de mercado e definição dos temas.",
          "Desenvolvimento e diagramação de 7 e-books.",
          "Estruturação da oferta.",
          "Copywriting de vendas.",
          "Criação da página de vendas.",
          "Cadastro dos produtos na plataforma.",
          "Desenvolvimento de 6 criativos para anúncios.",
          "Configuração das campanhas de anúncio.",
        ],
        closing: "Da estratégia à implementação, nossa equipe cuida de toda a estrutura.",
        cta: "Quero meu funil de e-books",
        alt: "Dois notebooks com os 7 e-books do Projeto Valen Digital, página de vendas, 6 criativos e campanhas de anúncios",
      },
      {
        key: "app" as Interest,
        name: "Projeto Valen App",
        headline: "Transforme sua ideia em um aplicativo próprio.",
        sub: "Desenvolvemos seu aplicativo e toda a estrutura comercial para você conquistar clientes e gerar receita no digital.",
        deliverables: [
          "Estruturação e desenvolvimento do aplicativo.",
          "Página de vendas.",
          "6 criativos estratégicos.",
          "Configuração de anúncios.",
        ],
        closing: "Sua ideia, nossa tecnologia e uma estrutura preparada para chegar ao mercado.",
        cta: "Quero meu próprio app",
        alt: "Mockups ilustrativos de telas de aplicativo em smartphones, página de vendas em notebook e anúncios",
      },
    ],
  },
  benefits: {
    headline: ["O que muda quando você tem a", "estrutura certa?"],
    items: [
      {
        title: "Mais tempo para focar no que você faz de melhor.",
        text: "Delegue a implementação técnica e concentre sua energia na sua expertise e no desenvolvimento do seu negócio.",
      },
      {
        title: "Novas possibilidades de receita.",
        text: "Transforme seus conhecimentos, habilidades e ideias em produtos que podem ser comercializados no digital.",
      },
      {
        title: "Novos canais de aquisição de clientes.",
        text: "Conte com uma estrutura desenvolvida para apresentar sua oferta e alcançar potenciais compradores.",
      },
      {
        title: "Mais agilidade na implementação.",
        text: "Não passe meses tentando descobrir como conectar cada etapa de um negócio digital.",
      },
      {
        title: "Estratégia, tecnologia e execução em um só lugar.",
        text: "Tenha uma equipe responsável pela construção integrada do seu projeto.",
      },
    ],
    cta: "Quero construir meu negócio digital",
  },
  experiences: {
    kicker: "EXPERIÊNCIAS REAIS",
    headline: "Resultados que falam por nós.",
    sub: "Conheça experiências reais de quem confiou no nosso trabalho.",
    instruction: "Arraste para conhecer mais histórias",
    images: [
      {
        image: testimonial1.url,
        preview: testimonialSmall1.url,
        width: 1080,
        height: 1350,
        alt: "Print de depoimento real 1 enviado à Agência Valen",
      },
      {
        image: testimonial2.url,
        preview: testimonialSmall2.url,
        width: 1080,
        height: 1350,
        alt: "Print de depoimento real 2 enviado à Agência Valen",
      },
      {
        image: testimonial3.url,
        preview: testimonialSmall3.url,
        width: 1080,
        height: 1350,
        alt: "Print de depoimento real 3 enviado à Agência Valen",
      },
      {
        image: testimonial4.url,
        preview: testimonialSmall4.url,
        width: 1080,
        height: 1350,
        alt: "Print de depoimento real 4 enviado à Agência Valen",
      },
      {
        image: testimonial5.url,
        preview: testimonialSmall5.url,
        width: 1080,
        height: 1350,
        alt: "Print de depoimento real 5 enviado à Agência Valen",
      },
      {
        image: testimonial6.url,
        preview: testimonialSmall6.url,
        width: 1080,
        height: 1350,
        alt: "Print de depoimento real 6 enviado à Agência Valen",
      },
    ],
  },
  // Social proof stays hidden on the public page while both lists are empty.
  // Add only real, authorised material; never invent names, photos or results.
  proof: {
    headline: ["Conheça quem já deu", "esse passo."],
    text: [
      "Por trás de cada projeto existe uma história, uma ideia e alguém que decidiu transformar seu potencial em realidade.",
      "Conheça experiências reais de quem já confiou em nossa metodologia.",
    ],
    testimonials: [] as {
      name: string;
      text: string;
      role?: string;
      photo?: string;
      youtube?: string;
    }[],
    cases: [] as {
      name: string;
      context: string;
      structure: string;
      period: string;
      investment: string;
      result: string;
      image?: string;
    }[],
    note: "Cada negócio possui suas particularidades. Os resultados dependem de fatores como mercado, oferta, execução e investimento.",
  },
  steps: {
    headline: ["Seu próximo negócio digital começa com uma", "aplicação."],
    items: [
      {
        title: "Preencha sua aplicação",
        text: "Conte-nos sobre você, seu negócio, sua expertise e o que deseja construir no mercado digital.",
      },
      {
        title: "Nossa equipe analisa seu projeto",
        text: "Avaliamos suas informações para compreender seus objetivos e identificar qual solução faz mais sentido para o seu momento.",
      },
      {
        title: "Conversamos sobre os próximos passos",
        text: "Nossa equipe entra em contato para apresentar as possibilidades de implementação do seu projeto.",
      },
      {
        title: "Começamos a implementação",
        text: "Com a proposta aprovada e o escopo definido, nossa equipe inicia o desenvolvimento da sua estrutura digital.",
      },
    ],
    cta: "Quero iniciar minha aplicação",
  },
  closing: {
    headline: ["Você não precisa aprender a fazer tudo aquilo que pode", "delegar."],
    maybe: [
      "Talvez você já tenha o conhecimento.",
      "Talvez já tenha uma ideia.",
      "Talvez já tenha identificado uma oportunidade.",
    ],
    text: [
      "O que falta é uma equipe capaz de transformar tudo isso em uma estrutura digital preparada para conquistar clientes e gerar vendas.",
      "É para isso que a VALEN AGÊNCIA existe.",
      "Estamos com aplicações abertas para profissionais, especialistas e empreendedores que desejam construir ou expandir seus negócios no digital.",
      "Queremos conhecer você, entender seu momento e descobrir o que podemos construir juntos.",
    ],
    cta: "Quero iniciar minha aplicação",
    micro: "Seu próximo negócio digital pode começar aqui.",
  },
  footer: { tagline: "Estratégia. Tecnologia. Execução." },
};

/** A validated Gumlet embed URL, or an empty string for any other address. */
export function gumletEmbedUrl(input: string): string {
  const text = input.trim();
  if (!text) return "";
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return "";
  }
  if (url.protocol !== "https:" || url.hostname !== "play.gumlet.io") return "";
  if (!/^\/embed\/[a-f0-9]{24}\/?$/.test(url.pathname)) return "";
  return url.toString();
}

/** The 11-character video id of a YouTube link, or an empty string when the link is not a YouTube video. */
export function youtubeId(input: string): string {
  const text = input.trim();
  if (!text) return "";
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return "";
  }
  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, "");
  let id = "";
  if (host === "youtu.be") id = url.pathname.split("/")[1] ?? "";
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v") ?? "";
    else id = /^\/(?:embed|shorts|live)\/([^/]+)/.exec(url.pathname)?.[1] ?? "";
  }
  return /^[\w-]{11}$/.test(id) ? id : "";
}
