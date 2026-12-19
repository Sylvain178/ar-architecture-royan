import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { fetchHouses } from "@/api/houses";
import { HouseMap } from "@/components/house-map";

const Home = () => {
  const { data: houses = [], isPending, error } = useQuery({
    queryKey: ["houses"],
    queryFn: fetchHouses,
  });

  return (
    <main className="mx-auto flex min-h-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">Maisons remarquables de Royan</h1>
        <p className="text-sm">
          Découvrez le patrimoine architectural de Royan : localisation sur la carte, photos, liens et
          commentaires.
        </p>
        <div>
          <Link to="/admin" className="text-sm underline">
            Administration
          </Link>
        </div>
      </header>
      {error ? <p role="alert">{error.message}</p> : null}
      {isPending ? <p>Chargement…</p> : null}
      <HouseMap houses={houses} />
      <ul className="grid gap-4 sm:grid-cols-2">
        {houses.map((house) => (
          <li key={house.id} className="rounded-lg border p-4">
            <Link
              to="/maisons/$maisonId"
              params={{ maisonId: String(house.id) }}
              className="text-lg font-medium underline"
            >
              {house.name}
            </Link>
            <p className="text-sm text-gray-600">{house.address}</p>
            <p className="mt-2 text-sm">{house.description}</p>
          </li>
        ))}
      </ul>
    </main>
  );
};

export const Route = createFileRoute("/")({ component: Home });
