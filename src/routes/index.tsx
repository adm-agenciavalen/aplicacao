import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { Landing } from "@/components/landing/Landing";
import { landingVideoQuery } from "@/lib/admin-queries";
import { landing } from "@/lib/landing-content";

const { title, description } = landing.seo;

// No og:image here, so hosting can supply the project's social preview.
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(landingVideoQuery),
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
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap",
      },
    ],
  }),
  // The page never depends on the video setting: without it, it renders with the cover only.
  errorComponent: WithoutVideo,
  notFoundComponent: WithoutVideo,
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(landingVideoQuery);
  return <Landing videoId={data.videoId} gumletUrl={data.gumletUrl} />;
}

function WithoutVideo() {
  return <Landing videoId="" />;
}
