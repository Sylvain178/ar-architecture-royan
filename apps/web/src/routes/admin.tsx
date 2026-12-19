import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import type { HouseSummary, HouseWrite } from "@/api/generated/types.gen";
import {
  adminApproveComment,
  adminCreateHouse,
  adminDeleteHousePhoto,
  adminListPendingComments,
  adminRejectComment,
  adminUpdateHouse,
  adminUploadHousePhoto,
  fetchHouse,
  fetchHouses,
} from "@/api/houses";

const TOKEN_KEY = "maisons-royan-admin-token";

const emptyForm = {
  name: "",
  address: "",
  latitude: "45.6276",
  longitude: "-1.0299",
  description: "",
  links: "",
};

const readStoredToken = () =>
  typeof sessionStorage === "undefined" ? "" : (sessionStorage.getItem(TOKEN_KEY) ?? "");

const Admin = () => {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(readStoredToken);
  const [editing, setEditing] = useState<HouseSummary | "new" | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [caption, setCaption] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  useEffect(() => {
    if (typeof sessionStorage === "undefined") {
      return;
    }
    if (token === "") {
      sessionStorage.removeItem(TOKEN_KEY);
    } else {
      sessionStorage.setItem(TOKEN_KEY, token);
    }
  }, [token]);

  const housesQuery = useQuery({ queryKey: ["houses"], queryFn: fetchHouses });
  const selectedHouse = editing !== null && editing !== "new" ? editing : null;
  const detailQuery = useQuery({
    queryKey: ["house", selectedHouse?.id],
    queryFn: () => fetchHouse(selectedHouse?.id ?? 0),
    enabled: selectedHouse !== null,
  });
  const pendingQuery = useQuery({
    queryKey: ["admin-pending", token],
    queryFn: () => adminListPendingComments(token),
    enabled: token !== "",
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["houses"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-pending"] });
  };

  const saveMutation = useMutation({
    mutationFn: (input: HouseWrite) => {
      if (editing !== null && editing !== "new") {
        return adminUpdateHouse(token, editing.id, input);
      }
      return adminCreateHouse(token, input);
    },
    onSuccess: () => {
      invalidate();
      setEditing(null);
    },
  });

  const moderateMutation = useMutation({
    mutationFn: ({ commentId, approve }: { commentId: number; approve: boolean }) =>
      approve ? adminApproveComment(token, commentId) : adminRejectComment(token, commentId),
    onSuccess: invalidate,
  });

  const deletePhotoMutation = useMutation({
    mutationFn: (photoId: number) => adminDeleteHousePhoto(token, photoId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["house", selectedHouse?.id] });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      if (selectedHouse === null) {
        throw new Error("Sélectionnez d'abord une maison.");
      }
      return adminUploadHousePhoto(token, selectedHouse.id, caption, file);
    },
    onSuccess: () => {
      setCaption("");
      setPhotoFile(null);
      void queryClient.invalidateQueries({ queryKey: ["house", selectedHouse?.id] });
    },
  });

  const startEdit = (house: HouseSummary) => {
    setEditing(house);
    setForm({
      name: house.name,
      address: house.address,
      latitude: String(house.latitude),
      longitude: String(house.longitude),
      description: house.description,
      links: house.links.join("\n"),
    });
  };

  const startNew = () => {
    setEditing("new");
    setForm(emptyForm);
  };

  const submitHouse = () => {
    saveMutation.mutate({
      name: form.name,
      address: form.address,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      description: form.description,
      links: form.links
        .split("\n")
        .map((link) => link.trim())
        .filter((link) => link !== ""),
    });
  };

  const mutationError = saveMutation.isError
    ? saveMutation.error
    : moderateMutation.isError
      ? moderateMutation.error
      : deletePhotoMutation.isError
        ? deletePhotoMutation.error
        : uploadMutation.isError
          ? uploadMutation.error
          : null;

  return (
    <main className="mx-auto flex min-h-full max-w-4xl flex-col gap-8 p-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">Administration</h1>
        <Link to="/" className="text-sm underline">
          ← Retour à la carte
        </Link>
      </header>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Jeton administrateur</h2>
        <input
          type="password"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="Jeton ADMIN_TOKEN"
          className="rounded-lg border p-2"
        />
        <p className="text-sm text-gray-600">
          Le jeton est celui de la variable ADMIN_TOKEN, à renseigner dans les secrets de l'application
          Studio. Il reste dans la session du navigateur.
        </p>
      </section>

      {mutationError ? <p role="alert">{mutationError.message}</p> : null}
      {housesQuery.isError ? <p role="alert">{housesQuery.error.message}</p> : null}
      {pendingQuery.isError ? <p role="alert">{pendingQuery.error.message}</p> : null}

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Maisons</h2>
          <button type="button" onClick={startNew} className="rounded-lg border px-3 py-1 text-sm">
            Nouvelle maison
          </button>
        </div>
        <ul className="flex flex-col gap-2">
          {(housesQuery.data ?? []).map((house) => (
            <li key={house.id} className="flex items-center justify-between rounded-lg border p-3">
              <span>{house.name}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => startEdit(house)} className="text-sm underline">
                  Modifier
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(house)}
                  className="text-sm underline"
                >
                  Photos
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {editing !== null ? (
        <section className="flex flex-col gap-3 rounded-lg border p-4">
          <h2 className="text-xl font-semibold">
            {editing === "new" ? "Nouvelle maison" : `Modifier ${editing.name}`}
          </h2>
          <input
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Nom"
            required
            className="rounded-lg border p-2"
          />
          <input
            value={form.address}
            onChange={(event) => setForm({ ...form, address: event.target.value })}
            placeholder="Adresse"
            className="rounded-lg border p-2"
          />
          <div className="flex gap-2">
            <input
              type="number"
              step="any"
              value={form.latitude}
              onChange={(event) => setForm({ ...form, latitude: event.target.value })}
              placeholder="Latitude"
              className="w-1/2 rounded-lg border p-2"
            />
            <input
              type="number"
              step="any"
              value={form.longitude}
              onChange={(event) => setForm({ ...form, longitude: event.target.value })}
              placeholder="Longitude"
              className="w-1/2 rounded-lg border p-2"
            />
          </div>
          <textarea
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            placeholder="Description"
            rows={4}
            className="rounded-lg border p-2"
          />
          <textarea
            value={form.links}
            onChange={(event) => setForm({ ...form, links: event.target.value })}
            placeholder="Liens, un par ligne (https://…)"
            rows={3}
            className="rounded-lg border p-2"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={submitHouse}
              disabled={saveMutation.isPending}
              className="rounded-lg bg-black px-4 py-2 text-white disabled:opacity-50"
            >
              Enregistrer
            </button>
            <button type="button" onClick={() => setEditing(null)} className="rounded-lg border px-4 py-2">
              Annuler
            </button>
          </div>
        </section>
      ) : null}

      {selectedHouse !== null ? (
        <section className="flex flex-col gap-3 rounded-lg border p-4">
          <h2 className="text-xl font-semibold">Photos de {selectedHouse.name}</h2>
          {detailQuery.isPending ? <p>Chargement…</p> : null}
          {detailQuery.isError ? <p role="alert">{detailQuery.error.message}</p> : null}
          <ul className="grid gap-4 sm:grid-cols-2">
            {(detailQuery.data?.photos ?? []).map((photo) => (
              <li key={photo.id} className="flex flex-col gap-2">
                <img src={photo.url} alt={photo.caption} className="rounded-lg border" />
                <button
                  type="button"
                  onClick={() => deletePhotoMutation.mutate(photo.id)}
                  className="text-sm text-red-700 underline"
                >
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
          <input
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            placeholder="Légende"
            className="rounded-lg border p-2"
          />
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setPhotoFile(event.target.files?.[0] ?? null)}
            className="rounded-lg border p-2"
          />
          <button
            type="button"
            disabled={photoFile === null || uploadMutation.isPending}
            onClick={() => {
              if (photoFile !== null) {
                uploadMutation.mutate(photoFile);
              }
            }}
            className="rounded-lg bg-black px-4 py-2 text-white disabled:opacity-50"
          >
            Envoyer la photo
          </button>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Commentaires en attente</h2>
        {token === "" ? <p>Renseignez le jeton administrateur pour charger les commentaires.</p> : null}
        {pendingQuery.isPending && token !== "" ? <p>Chargement…</p> : null}
        {(pendingQuery.data ?? []).length === 0 && token !== "" && !pendingQuery.isPending ? (
          <p>Aucun commentaire en attente.</p>
        ) : null}
        <ul className="flex flex-col gap-2">
          {(pendingQuery.data ?? []).map((comment) => (
            <li key={comment.id} className="rounded-lg border p-3">
              <p className="text-sm font-medium">
                {comment.author} — maison n°{comment.house_id}
              </p>
              <p className="text-sm">{comment.body}</p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => moderateMutation.mutate({ commentId: comment.id, approve: true })}
                  className="rounded-lg bg-black px-3 py-1 text-sm text-white"
                >
                  Valider
                </button>
                <button
                  type="button"
                  onClick={() => moderateMutation.mutate({ commentId: comment.id, approve: false })}
                  className="rounded-lg border px-3 py-1 text-sm"
                >
                  Rejeter
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
};

export const Route = createFileRoute("/admin")({ component: Admin });
