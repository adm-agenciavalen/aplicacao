import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireAdmin } from "./auth.middleware";
import { gumletEmbedUrl, youtubeId } from "./landing-content";
import { readVideoUrl, writeVideoUrl } from "./landing.server";

// Public by design: only the video shown on the commercial page.
export const getLandingVideo = createServerFn({ method: "GET" }).handler(async () => {
  const url = await readVideoUrl();
  return { videoId: youtubeId(url), gumletUrl: gumletEmbedUrl(url) };
});

export const getLandingAdmin = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => ({
    admin: true,
    email: context.admin.email,
    videoUrl: await readVideoUrl(),
  }));

/** Saves the presentation video link; an empty link removes the video from the page. */
export const saveLandingVideo = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) =>
    z
      .object({ url: z.string().trim().max(600) })
      .refine((v) => v.url === "" || youtubeId(v.url) !== "" || gumletEmbedUrl(v.url) !== "")
      .parse(d),
  )
  .handler(async ({ data }) => {
    try {
      await writeVideoUrl(data.url);
    } catch (error) {
      console.error("landing_settings write failed", error);
      throw new Error("Não foi possível salvar o vídeo.");
    }
    return { ok: true, videoId: youtubeId(data.url), gumletUrl: gumletEmbedUrl(data.url) };
  });
