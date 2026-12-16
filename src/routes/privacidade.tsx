import { createFileRoute, Link } from "@tanstack/react-router";

import logoImage from "@/assets/valen-logo.webp.asset.json";
import { config } from "@/lib/catalog";

const title = "Privacidade | Agência Valen";
const description =
  "Como a Agência Valen usa os dados compartilhados na aplicação comercial e como exercer seus direitos.";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Privacy,
});

function Privacy() {
  return (
    <div className="valen-crm">
      <header>
        <img src={logoImage.url} alt="Agência Valen" width={460} height={123} />
        <Link to="/">Voltar à aplicação</Link>
      </header>
      <main className="privacy">
        <p className="eyebrow">Agência Valen</p>
        <h1>Privacidade na aplicação comercial</h1>
        <p>
          Ao solicitar uma avaliação, você compartilha informações com a Agência Valen. Este aviso
          explica o uso desses dados no funil e no atendimento comercial.
        </p>
        <h2>O que registramos e para quê</h2>
        <p>
          Ao avançar em cada tela, registramos seus dados de contato e as respostas enviadas até
          aquele ponto, mesmo se você parar antes do final. Usamos nome, e-mail, WhatsApp, perfil
          profissional opcional, objetivos e descrição do projeto para analisar seu pedido, preparar
          uma conversa e acompanhar o atendimento. A preferência de pagamento auxilia a proposta
          comercial. Não solicitamos dados de cartão.
        </p>
        <p>
          Registramos também data, etapa, origem e parâmetros de campanha presentes no link. Usamos
          esses dados para acompanhar os pedidos e entender como chegam até a agência. Ao enviar o contato
          e ao concluir a aplicação, informamos esses marcos à Meta (Facebook e Instagram) pela API de
          Conversões, com e-mail, telefone e primeiro nome criptografados (hash), endereço IP e navegador,
          para medir e otimizar nossos anúncios. As respostas abertas não são enviadas. Se você recusou as
          métricas, esse envio não acontece. Evite inserir
          documentos, senhas, dados de saúde ou dados pessoais de terceiros nas respostas abertas.
        </p>
        <h2>Preferências de navegação</h2>
        <p>
          A aba mantém um rascunho para você voltar às perguntas. O navegador guarda sua escolha
          sobre métricas. Se você permitir, registraremos um identificador da jornada, as telas
          acessadas e os horários para medir visitas, conversão e abandono. Com a mesma permissão, o
          Pixel da Meta (Facebook e Instagram) recebe as páginas visitadas e marcos como início e
          conclusão da aplicação, sem nome, e-mail, telefone ou respostas, para medir e otimizar
          nossos anúncios. Você pode recusar e preencher a aplicação normalmente. Para mudar de
          ideia, abra “Privacidade e preferências” no rodapé da aplicação. A alteração vale para
          medições futuras.
        </p>
        <h2>Quem pode acessar</h2>
        <p>
          A equipe comercial autorizada pode consultar os cadastros e exportá-los para atendimento.
          A infraestrutura de hospedagem processa os dados para disponibilizar o serviço. Quando
          alguém abre um link de WhatsApp ou Instagram, o respectivo serviço passa a tratar aquela
          interação conforme suas próprias políticas.
        </p>
        <h2>Guarda e arquivamento</h2>
        <p>
          O CRM mantém histórico de atendimento. Retirar um contato do quadro ou arquivá-lo na
          planilha principal preserva o registro na planilha original. A agência avalia a
          necessidade de conservação para o atendimento, obrigações legais ou exercício de direitos.
          A equipe deve considerar também exportações e cópias de segurança ao atender pedidos de
          eliminação.
        </p>
        <h2>Seus direitos e contato</h2>
        <p>
          Para saber se tratamos seus dados, pedir acesso, correção, informações sobre
          compartilhamento ou solicitar eliminação quando aplicável, escreva para{" "}
          <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>. Informe o e-mail ou
          telefone usado no cadastro e o pedido. A equipe poderá confirmar sua identidade antes de
          fornecer informações ou alterar registros.
        </p>
        <p>
          Você também pode revogar seu consentimento para métricas. Se precisar levar uma questão à
          Autoridade Nacional de Proteção de Dados, consulte as orientações para titulares.{" "}
          <a href="https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados">Orientações da ANPD</a>
        </p>
      </main>
    </div>
  );
}
