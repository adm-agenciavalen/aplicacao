import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";

import { AdminError, AdminFrame, AdminNotFound, AdminPending } from "@/components/admin/AdminFrame";
import { landingAdminQuery, landingVideoQuery } from "@/lib/admin-queries";
import { gumletEmbedUrl, youtubeId } from "@/lib/landing-content";
import { saveLandingVideo } from "@/lib/landing.functions";

const title = "Página comercial | Valen";
const description = "Ajustes da página comercial da Agência Valen.";

export const Route = createFileRoute("/_authenticated/admin/pagina")({
  loader: ({ context }) => context.queryClient.ensureQueryData(landingAdminQuery),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: LandingSettings,
});

function LandingSettings() {
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(landingAdminQuery);
  const [url, setUrl] = useState(data.videoUrl);
  const [message, setMessage] = useState("");
  const save = useServerFn(saveLandingVideo);
  const mutation = useMutation({
    mutationFn: (value: string) => save({ data: { url: value } }),
    onSuccess: async (result) => {
      setMessage(
        result.videoId || result.gumletUrl
          ? "Vídeo salvo. Ele já aparece na página comercial."
          : "Vídeo removido da página comercial.",
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: landingAdminQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: landingVideoQuery.queryKey }),
      ]);
    },
    onError: () => setMessage("Não foi possível salvar. Confira a conexão e tente novamente."),
  });
  const nav = <Link to="/admin">Voltar ao CRM</Link>;
  if (!data.admin)
    return (
      <AdminFrame admin={false} email={data.email} nav={nav}>
        {null}
      </AdminFrame>
    );

  const id = youtubeId(url);
  const gumletUrl = gumletEmbedUrl(url);
  const invalid = url.trim() !== "" && !id && !gumletUrl;
  function submit(e: FormEvent) {
    e.preventDefault();
    if (invalid) {
      setMessage("Cole um link de vídeo do YouTube ou o endereço de incorporação da Gumlet.");
      return;
    }
    setMessage("");
    mutation.mutate(url.trim());
  }

  return (
    <AdminFrame admin email={data.email} nav={nav}>
      <div className="pagebox">
        <p className="eyebrow">Página comercial</p>
        <h1>
          Vídeo de <em>apresentação.</em>
        </h1>
        <p>
          Cole o link do vídeo no YouTube ou o endereço de incorporação da Gumlet. Ele aparece no
          player da primeira seção da página comercial; deixe em branco para mostrar apenas a capa.
        </p>
        <form onSubmit={submit}>
          <label htmlFor="videoUrl">Link do vídeo</label>
          <input
            id="videoUrl"
            type="url"
            inputMode="url"
            maxLength={600}
            placeholder="https://play.gumlet.io/embed/…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <div className="pageactions">
            <button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Salvando…" : "Salvar vídeo"}
            </button>
            <Link to="/">Ver página comercial</Link>
          </div>
          <p role="status">{message}</p>
        </form>
        {id || gumletUrl ? (
          <div className="pagepreview">
            <iframe
              title="Prévia do vídeo"
              src={gumletUrl || `https://www.youtube-nocookie.com/embed/${id}?rel=0`}
              loading="lazy"
              referrerPolicy={gumletUrl ? "origin" : undefined}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        ) : null}
      </div>
    </AdminFrame>
  );
}
