import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Check, TrendingUp, Users } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import closingImage from "@/assets/valen-hero.webp.asset.json";
import appImage from "@/assets/valen-app-entregaveis.png.asset.json";
import digitalImage from "@/assets/valen-digital-entregaveis.png.asset.json";
import structureImage from "@/assets/valen-lp-estrutura.webp.asset.json";
import leavesImage from "@/assets/valen-lp-folhas.webp.asset.json";
import logoImage from "@/assets/valen-lp-logo.webp.asset.json";
import resultsImage from "@/assets/valen-lp-resultados.png.asset.json";
import { INTEREST_KEY, METRICS_KEY, metricsChoice, trackEvent } from "@/lib/analytics";
import { landing, type Interest } from "@/lib/landing-content";
import { VideoPlayer } from "./VideoPlayer";
import { Testimonials } from "./Testimonials";

const icons = { calendar: CalendarDays, users: Users, trend: TrendingUp } as const;
const solutionImages: Record<Interest, string> = { digital: digitalImage.url, app: appImage.url };
const two = (n: number) => String(n).padStart(2, "0");

/** Headline whose last part is set in green serif italic. */
function Title({ parts }: { parts: readonly string[] }) {
  return (
    <>
      {parts[0]} <em>{parts[1]}</em>
    </>
  );
}

/** Every commercial button opens the first screen of the existing application, keeping the campaign parameters. */
function Cta({
  label,
  place,
  interest,
  light = false,
}: {
  label: string;
  place: string;
  interest?: Interest;
  light?: boolean;
}) {
  return (
    <Link
      to="/aplicacao"
      search={true}
      className={`cta ${light ? "light" : ""}`}
      onClick={() => {
        if (interest)
          try {
            sessionStorage.setItem(INTEREST_KEY, interest);
          } catch {
            /* the application simply starts without a pre-selected project */
          }
        trackEvent("cta_click", { location: place });
        if (interest) trackEvent(`interest_${interest}`, { location: place });
      }}
    >
      <span>{label}</span>
      <ArrowRight aria-hidden="true" />
    </Link>
  );
}

function Quote({ children }: { children: ReactNode }) {
  return <p className="quote rv">{children}</p>;
}

export function Landing({ videoId, gumletUrl = "" }: { videoId: string; gumletUrl?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [askConsent, setAskConsent] = useState(false);
  const { hero, authority, awareness, story, solutions, benefits, proof, steps, closing, footer } =
    landing;
  const hasProof = proof.testimonials.length > 0 || proof.cases.length > 0;

  useEffect(() => {
    setAskConsent(metricsChoice() === null);
    trackEvent("landing_view");
    const page = root.current;
    if (!page || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Sections below the first screen fade in as they are reached.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    page.classList.add("anim");
    page.querySelectorAll(".rv").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  function setPreference(value: boolean) {
    try {
      localStorage.setItem(METRICS_KEY, value ? "yes" : "no");
    } catch {
      /* the choice lasts for this visit only */
    }
    setAskConsent(false);
    if (value) trackEvent("landing_view");
  }

  return (
    <div className="valen-lp" ref={root}>
      <main>
        <section className="hero">
          <img className="leaf leaf-a" src={leavesImage.url} alt="" width={900} height={909} />
          <img className="leaf leaf-b" src={leavesImage.url} alt="" width={900} height={909} />
          <div className="wrap herocol">
            <img
              className="logo"
              src={logoImage.url}
              alt="Agência Valen"
              width={720}
              height={192}
            />
            <p className="kicker ruled">{hero.kicker.join(" • ")}</p>
            <h1>
              {hero.headline.split("e-books").map((part, i) => (
                <span key={part}>
                  {i ? <span className="nw">e-books</span> : null}
                  {part}
                </span>
              ))}{" "}
              <em>
                {hero.highlight}
                <svg viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M3 10C70 3 190 1 297 7" />
                </svg>
              </em>
            </h1>
            <p className="sub">{hero.sub}</p>
            <VideoPlayer videoId={videoId} gumletUrl={gumletUrl} />
            <Cta label={hero.cta} place="hero" />
            <p className="micro">{hero.micro}</p>
          </div>
        </section>

        <section className="authority" aria-labelledby="lp-authority">
          <div className="wrap">
            <h2 id="lp-authority" className="kicker ruled">
              {authority.title}
            </h2>
            <ul className="stats">
              {authority.items.map((item) => {
                const Icon = icons[item.icon as keyof typeof icons];
                return (
                  <li key={item.number} className="rv">
                    <span className="staticon">
                      <Icon aria-hidden="true" />
                    </span>
                    <div>
                      <strong>{item.number}</strong>
                      <span>{item.label}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="dark awareness">
          <div className="wrap split">
            <div>
              <h2 className="rv">
                <Title parts={awareness.headline} />
              </h2>
              <p className="lead rv">{awareness.lead}</p>
              <ul className="chips rv" aria-label="Etapas de um negócio digital">
                {awareness.parts.map((part) => (
                  <li key={part}>{part}</li>
                ))}
              </ul>
              {awareness.text.map((text) => (
                <p key={text} className="rv">
                  {text}
                </p>
              ))}
            </div>
            <figure className="rv">
              <img
                src={structureImage.url}
                alt="Pesquisa, produto, anúncios, página, aplicativo e vendas conectados em uma única estrutura"
                width={1100}
                height={1100}
                loading="lazy"
              />
            </figure>
          </div>
          <div className="wrap">
            <Quote>
              {awareness.quote[0]} <em>{awareness.quote[1]}</em>
            </Quote>
          </div>
        </section>

        <section className="story">
          <div className="wrap storygrid">
            <div className="storyhead">
              <p className="kicker rv">{story.kicker}</p>
              <h2 className="rv">{story.headline}</h2>
              <p className="rv">{story.intro}</p>
            </div>
            <figure className="rv">
              <img
                src={resultsImage.url}
                alt={story.alt}
                width={1254}
                height={1254}
                loading="lazy"
              />
            </figure>
            <div className="storytext">
              {story.text.map((text) => (
                <p key={text} className="rv">
                  {text}
                </p>
              ))}
              <Quote>
                {story.quote[0]} <em>{story.quote[1]}</em>
              </Quote>
            </div>
          </div>
        </section>

        <section className="solutions">
          <div className="wrap">
            <header className="sectionhead rv">
              <p className="kicker ruled">Nossas soluções</p>
              <h2>
                {solutions.headline[0]} <em>{solutions.headline[1]}</em>
              </h2>
              <p>{solutions.sub}</p>
            </header>
            {solutions.items.map((item, index) => (
              <article key={item.key} className={`solution ${index % 2 ? "flip" : ""}`}>
                <figure className="rv">
                  <img
                    src={solutionImages[item.key]}
                    alt={item.alt}
                    width={1122}
                    height={1402}
                    loading="lazy"
                  />
                  <figcaption>Imagem ilustrativa</figcaption>
                </figure>
                <div className="rv">
                  <p className="solutionname">
                    <i>{two(index + 1)}</i>
                    {item.name}
                  </p>
                  <h3>{item.headline}</h3>
                  <p className="solutionsub">{item.sub}</p>
                  <h4>O que entregamos</h4>
                  <ul className="deliverables">
                    {item.deliverables.map((deliverable) => (
                      <li key={deliverable}>
                        <Check aria-hidden="true" />
                        {deliverable}
                      </li>
                    ))}
                  </ul>
                  <p className="closingline">{item.closing}</p>
                  <Cta label={item.cta} place={`solucao_${item.key}`} interest={item.key} />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="dark benefits">
          <div className="wrap">
            <h2 className="rv">
              <Title parts={benefits.headline} />
            </h2>
            <ol className="bento">
              {benefits.items.map((item, index) => (
                <li key={item.title} className="rv">
                  <i>{two(index + 1)}</i>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ol>
            <div className="center rv">
              <Cta label={benefits.cta} place="beneficios" light />
            </div>
          </div>
        </section>

        <Testimonials />

        {hasProof ? (
          <section className="dark proof">
            <div className="wrap">
              <header className="sectionhead rv">
                <h2>
                  <Title parts={proof.headline} />
                </h2>
                {proof.text.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </header>
              <div className="prooflist">
                {proof.testimonials.map((item) => (
                  <figure key={item.name + item.text} className="testimonial rv">
                    {item.youtube ? (
                      <iframe
                        title={`Depoimento de ${item.name}`}
                        src={`https://www.youtube-nocookie.com/embed/${item.youtube}?rel=0`}
                        loading="lazy"
                        allow="encrypted-media; picture-in-picture"
                        allowFullScreen
                      />
                    ) : null}
                    <blockquote>{item.text}</blockquote>
                    <figcaption>
                      {item.photo ? (
                        <img src={item.photo} alt="" width={96} height={96} loading="lazy" />
                      ) : null}
                      <span>
                        <strong>{item.name}</strong>
                        {item.role ? <small>{item.role}</small> : null}
                      </span>
                    </figcaption>
                  </figure>
                ))}
                {proof.cases.map((item) => (
                  <article key={item.name} className="case rv">
                    {item.image ? <img src={item.image} alt="" loading="lazy" /> : null}
                    <h3>{item.name}</h3>
                    <dl>
                      <dt>Contexto do projeto</dt>
                      <dd>{item.context}</dd>
                      <dt>Estrutura desenvolvida</dt>
                      <dd>{item.structure}</dd>
                      <dt>Período analisado</dt>
                      <dd>{item.period}</dd>
                      <dt>Investimento realizado</dt>
                      <dd>{item.investment}</dd>
                      <dt>Resultado comprovado</dt>
                      <dd>{item.result}</dd>
                    </dl>
                  </article>
                ))}
              </div>
              <p className="note">{proof.note}</p>
            </div>
          </section>
        ) : null}

        <section className="steps">
          <div className="wrap">
            <header className="sectionhead rv">
              <p className="kicker ruled">Como funciona</p>
              <h2>
                <Title parts={steps.headline} />
              </h2>
            </header>
            <ol className="journey">
              {steps.items.map((item, index) => (
                <li key={item.title} className="rv">
                  <i>{two(index + 1)}</i>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ol>
            <div className="center rv">
              <Cta label={steps.cta} place="como_funciona" />
            </div>
          </div>
        </section>

        <section className="dark closing">
          <img src={closingImage.url} alt="" width={1280} height={853} loading="lazy" />
          <div className="wrap">
            <div className="closingcol">
              <h2 className="rv">
                <Title parts={closing.headline} />
              </h2>
              <p className="maybe rv">
                {closing.maybe.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </p>
              {closing.text.map((text) => (
                <p key={text} className="rv">
                  {text}
                </p>
              ))}
              <div className="rv">
                <Cta label={closing.cta} place="convite_final" light />
                <p className="micro">{closing.micro}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <img src={logoImage.url} alt="Agência Valen" width={720} height={192} loading="lazy" />
          <p className="tagline">{footer.tagline}</p>
          <nav aria-label="Rodapé">
            <Link to="/privacidade">Política de privacidade</Link>
          </nav>
          <p className="fine">{hero.deadlineNote}</p>
          <p className="fine">
            © {new Date().getFullYear()} VALEN AGÊNCIA. Todos os direitos reservados.
          </p>
        </div>
      </footer>

      {askConsent ? (
        <aside className="consent" aria-label="Preferência de medição">
          <span>Permite medir sua visita para melhorarmos esta página?</span>
          <button onClick={() => setPreference(true)}>Permitir</button>
          <button onClick={() => setPreference(false)}>Agora não</button>
        </aside>
      ) : null}
    </div>
  );
}
