import { describe, expect, it } from "vitest";

import { gumletEmbedUrl, youtubeId } from "@/lib/landing-content";

describe("presentation video link", () => {
  it("accepts the usual YouTube link formats", () => {
    expect(youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://youtu.be/dQw4w9WgXcQ?si=abc")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });
  it("refuses links that are not a YouTube video", () => {
    expect(youtubeId("")).toBe("");
    expect(youtubeId("https://vimeo.com/123456789")).toBe("");
    expect(youtubeId("https://evil.example/watch?v=dQw4w9WgXcQ")).toBe("");
    expect(youtubeId("https://www.youtube.com/watch?v=short")).toBe("");
  });
  it("accepts the Gumlet presentation video embed URL", () => {
    const url =
      "https://play.gumlet.io/embed/6b1b30788ec7ec0faf7cf256?background=false&autoplay=true&loop=false&disable_player_controls=false&signed_token=03e4d6bd63cb9d3a70c1575692ef392095da6b35&signed_expires=2112304495";
    expect(gumletEmbedUrl(url)).toBe(url);
  });
  it("refuses invalid or non-Gumlet embed URLs", () => {
    expect(gumletEmbedUrl("")).toBe("");
    expect(gumletEmbedUrl("http://play.gumlet.io/embed/6b1b30788ec7ec0faf7cf256")).toBe("");
    expect(gumletEmbedUrl("https://evil.example/embed/6b1b30788ec7ec0faf7cf256")).toBe("");
    expect(gumletEmbedUrl("https://play.gumlet.io/watch/6b1b30788ec7ec0faf7cf256")).toBe("");
  });
});
