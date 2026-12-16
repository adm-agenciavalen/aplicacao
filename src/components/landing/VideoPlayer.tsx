import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import coverImage from "@/assets/valen-lp-capa-video.webp.asset.json";
import { trackEvent } from "@/lib/analytics";
import { landing } from "@/lib/landing-content";

interface YTPlayer {
  getDuration?: () => number;
  getCurrentTime?: () => number;
  destroy?: () => void;
}
interface YTApi {
  Player: new (
    element: HTMLElement,
    options: { events: { onStateChange: (event: { data: number }) => void } },
  ) => YTPlayer;
}
type YTWindow = { YT?: Partial<YTApi>; onYouTubeIframeAPIReady?: () => void };

let api: Promise<YTApi> | undefined;
// Loaded only after the visitor presses play; it reports progress, the iframe plays without it.
function loadApi(): Promise<YTApi> {
  return (api ??= new Promise((resolve) => {
    const w = window as unknown as YTWindow;
    const ready = () => {
      if (w.YT?.Player) resolve(w.YT as YTApi);
    };
    if (w.YT?.Player) return ready();
    w.onYouTubeIframeAPIReady = ready;
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.head.append(script);
  }));
}

/** 16:9 player: shows the cover, and loads the configured video only when the visitor presses play. */
export function VideoPlayer({ videoId, gumletUrl = "" }: { videoId: string; gumletUrl?: string }) {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const [cover, highlight] = landing.hero.videoCover;

  useEffect(() => {
    const element = frame.current;
    if (!playing || !element || gumletUrl) return;
    let player: YTPlayer | undefined;
    let cancelled = false;
    const reached = new Set<number>();
    void loadApi().then((YT) => {
      if (cancelled) return;
      player = new YT.Player(element, {
        events: {
          onStateChange: ({ data }) => {
            if (data === 0 && !reached.has(100)) {
              reached.add(100);
              trackEvent("video_complete");
            }
          },
        },
      });
    });
    const timer = window.setInterval(() => {
      const total = player?.getDuration?.() ?? 0;
      const now = player?.getCurrentTime?.() ?? 0;
      if (total <= 0) return;
      for (const mark of [25, 50, 75])
        if ((now / total) * 100 >= mark && !reached.has(mark)) {
          reached.add(mark);
          trackEvent(`video_${mark}`);
        }
    }, 1000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [playing, gumletUrl]);

  if (playing)
    return (
      <div className="video">
        <iframe
          ref={frame}
          title="Vídeo de apresentação da Agência Valen"
          src={
            gumletUrl ||
            `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1&enablejsapi=1`
          }
          referrerPolicy={gumletUrl ? "origin" : undefined}
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write"
          allowFullScreen
        />
      </div>
    );

  const copy = (
    <span className="videocopy">
      <span className="videorule" aria-hidden="true" />
      <span>
        {cover} <em>{highlight}</em>
      </span>
    </span>
  );
  const image = <img src={coverImage.url} alt="" width={1536} height={864} fetchPriority="high" />;

  // Without a video link there is nothing to play, so the cover is shown without a play button.
  if (!videoId && !gumletUrl)
    return (
      <div className="video">
        {image}
        {copy}
      </div>
    );

  return (
    <button
      type="button"
      className="video"
      aria-label="Assistir ao vídeo: conheça a solução completa da Valen para o seu negócio digital"
      onClick={() => {
        trackEvent("video_start");
        setPlaying(true);
      }}
    >
      {image}
      {copy}
      <span className="play" aria-hidden="true">
        <Play />
      </span>
    </button>
  );
}
