import * as Dialog from "@radix-ui/react-dialog";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { landing } from "@/lib/landing-content";

export function Testimonials() {
  const content = landing.experiences;
  const [viewport, api] = useEmblaCarousel({ align: "start", loop: false, slidesToScroll: 1 });
  const [selected, setSelected] = useState(0);
  const [snaps, setSnaps] = useState<number[]>([]);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const image = expanded === null ? null : content.images[expanded];

  useEffect(() => {
    if (!api) return;
    const update = () => {
      setSelected(api.selectedScrollSnap());
      setSnaps(api.scrollSnapList());
      setCanPrev(api.canScrollPrev());
      setCanNext(api.canScrollNext());
    };
    update();
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);

  return (
    <section className="experiences" aria-labelledby="experiences-heading">
      <div className="wrap">
        <header className="sectionhead">
          <p className="kicker">{content.kicker}</p>
          <h2 id="experiences-heading">{content.headline}</h2>
          <p>{content.sub}</p>
        </header>
        <div
          className="experience-viewport"
          ref={viewport}
          role="region"
          aria-roledescription="carrossel"
          aria-label="Depoimentos reais"
        >
          <div className="experience-track">
            {content.images.map((item, index) => (
              <div
                className="experience-slide"
                key={item.image}
                role="group"
                aria-roledescription="depoimento"
                aria-label={`${index + 1} de ${content.images.length}`}
              >
                <Button
                  variant="ghost"
                  className="experience-image"
                  aria-label={`Ampliar depoimento ${index + 1}`}
                  onClick={(event) => {
                    if (!event.defaultPrevented) setExpanded(index);
                  }}
                >
                  <img
                    src={item.preview}
                    srcSet={`${item.preview} 640w, ${item.image} 1080w`}
                    sizes="(max-width: 900px) 75vw, 380px"
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                </Button>
              </div>
            ))}
          </div>
        </div>
        <div className="experience-controls">
          <Button
            variant="ghost"
            className="experience-arrow"
            aria-label="Depoimento anterior"
            title="Depoimento anterior"
            disabled={!canPrev}
            onClick={() => api?.scrollPrev()}
          >
            <ArrowLeft />
          </Button>
          <div className="experience-dots" aria-label="Progresso dos depoimentos">
            {snaps.map((_, index) => (
              <Button
                key={index}
                variant="ghost"
                className="experience-dot"
                aria-label={`Ir para posição ${index + 1}`}
                aria-current={selected === index}
                onClick={() => api?.scrollTo(index)}
              />
            ))}
          </div>
          <Button
            variant="ghost"
            className="experience-arrow"
            aria-label="Próximo depoimento"
            title="Próximo depoimento"
            disabled={!canNext}
            onClick={() => api?.scrollNext()}
          >
            <ArrowRight />
          </Button>
        </div>
        <p className="experience-instruction">{content.instruction}</p>
      </div>
      <Dialog.Root
        open={image != null}
        onOpenChange={(open) => {
          if (!open) setExpanded(null);
        }}
      >
        <Dialog.Portal>
          <div className="valen-lp experience-layer">
            <Dialog.Overlay className="experience-overlay" />
            <Dialog.Content className="experience-dialog" aria-describedby={undefined}>
              <Dialog.Title className="sr-only">Depoimento ampliado</Dialog.Title>
              <Dialog.Close asChild>
                <Button
                  variant="ghost"
                  className="experience-close"
                  aria-label="Fechar depoimento"
                  title="Fechar depoimento"
                >
                  <X />
                </Button>
              </Dialog.Close>
              {image ? (
                <img src={image.image} alt={image.alt} width={image.width} height={image.height} />
              ) : null}
            </Dialog.Content>
          </div>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
