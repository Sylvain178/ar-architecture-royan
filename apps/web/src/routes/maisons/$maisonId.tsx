import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { fetchHouse, postComment } from "@/api/houses";

const isWebUrl = (value: string) => /^https?:\/\//u.test(value);

const Maison = () => {
  const { maisonId } = Route.useParams();
  const houseId = Number(maisonId);
  const validId = Number.isInteger(houseId) && houseId > 0;
  const { data: house, isPending, error } = useQuery({
    queryKey: ["house", houseId],
    queryFn: () => fetchHouse(houseId),
    enabled: validId,
  });
  const [author, setAuthor] = useState("");
  const [body, setBody] = useState("");
  const [sent, setSent] = useState(false);
  const commentMutation = useMutation({
    mutationFn: () => postComment(houseId, { author, body }),
    onSuccess: () => {
      setBody("");
      setSent(true);
    },
  });

  if (!validId) {
    return <main className="p-6">Identifiant de maison invalide.</main>;
  }

  return (
    <main className="mx-auto flex min-h-full max-w-3xl flex-col gap-6 p-6">
      <Link to="/" className="text-sm underline">
        ← Retour à la carte
      </Link>
      {isPending ? <p>Chargement…</p> : null}
      {error ? <p role="alert">{error.message}</p> : null}
      {house ? (
        <article className="flex flex-col gap-4">
          <h1 className="text-3xl font-semibold">{house.name}</h1>
          <p className="text-sm text-gray-600">{house.address}</p>
          <p>{house.description}</p>
          {house.links.length > 0 ? (
            <ul className="list-disc pl-5">
              {house.links.filter(isWebUrl).map((link) => (
                <li key={link}>
                  <a href={link} target="_blank" rel="noreferrer" className="underline">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          {house.photos.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {house.photos.map((photo) => (
                <figure key={photo.id}>
                  <img src={photo.url} alt={photo.caption} className="rounded-lg border" />
                  {photo.caption ? (
                    <figcaption className="mt-1 text-sm">{photo.caption}</figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          ) : null}
          <section>
            <h2 className="text-xl font-semibold">Commentaires</h2>
            {house.comments.length === 0 ? <p>Aucun commentaire pour le moment.</p> : null}
            <ul className="mt-2 flex flex-col gap-2">
              {house.comments.map((comment) => (
                <li key={comment.id} className="rounded-lg border p-3">
                  <p className="text-sm font-medium">{comment.author}</p>
                  <p className="text-sm">{comment.body}</p>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-semibold">Laisser un commentaire</h2>
            <form
              className="mt-2 flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                setSent(false);
                commentMutation.mutate();
              }}
            >
              <input
                value={author}
                onChange={(event) => setAuthor(event.target.value)}
                placeholder="Votre nom"
                required
                maxLength={120}
                className="rounded-lg border p-2"
              />
              <textarea
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Votre commentaire"
                required
                rows={4}
                className="rounded-lg border p-2"
              />
              <button
                type="submit"
                disabled={commentMutation.isPending}
                className="rounded-lg bg-black px-4 py-2 text-white disabled:opacity-50"
              >
                Envoyer
              </button>
            </form>
            {commentMutation.isError ? (
              <p role="alert">{commentMutation.error.message}</p>
            ) : null}
            {sent ? <p>Merci ! Votre commentaire sera publié après validation.</p> : null}
          </section>
        </article>
      ) : null}
    </main>
  );
};

export const Route = createFileRoute("/maisons/$maisonId")({ component: Maison });
