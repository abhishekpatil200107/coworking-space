import { useCallback, useEffect, useState } from "react";
import { Heart, LoaderCircle, MapPin, RefreshCw, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../../services/api";

const imageFor = (workspace) => workspace.images?.[0] || "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80";

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadFavorites = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/users/favorites");
      setFavorites(response.data?.favorites || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load your saved spaces.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.get("/users/favorites").then((response) => {
      if (active) setFavorites(response.data?.favorites || []);
    }).catch((requestError) => {
      if (active) setError(requestError.response?.data?.message || "Could not load your saved spaces.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const removeFavorite = async (id) => {
    try {
      await api.delete(`/users/favorites/${id}`);
      setFavorites((current) => current.filter((workspace) => workspace._id !== id));
      toast.success("Removed from favorites.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Could not remove this favorite.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-rose-600">Your saved list</p>
          <h1 className="mt-2 flex items-center gap-2 text-3xl font-bold text-slate-900"><Heart className="fill-rose-500 text-rose-500" /> Favorite spaces</h1>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-500">Only workspaces you save with the heart button appear here.</p><button type="button" onClick={loadFavorites} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"><RefreshCw size={15} className={loading ? "animate-spin" : ""} />Refresh</button></div>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loading ? <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-sm text-slate-500"><LoaderCircle className="animate-spin text-blue-600" />Loading your saved spaces…</div>
          : error ? <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}<button onClick={loadFavorites} className="ml-3 font-semibold underline">Retry</button></div>
            : favorites.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><Heart className="mx-auto text-rose-400" size={34} /><h2 className="mt-4 text-xl font-bold text-slate-900">No favorites yet</h2><p className="mt-2 text-sm text-slate-500">Select the heart on a workspace card to save it here.</p><Link to="/spaces" className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">Explore spaces</Link></div>
              : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{favorites.map((workspace) => <article key={workspace._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><Link to={`/spaces/${workspace._id}`}><img src={imageFor(workspace)} alt={workspace.name} className="h-48 w-full object-cover" /><div className="p-5"><p className="text-xs font-semibold uppercase tracking-wide text-blue-600">{workspace.workspaceType?.replaceAll("_", " ")}</p><h2 className="mt-2 text-lg font-bold text-slate-900">{workspace.name}</h2><p className="mt-2 flex items-center gap-1 text-sm text-slate-500"><MapPin size={15} />{workspace.location?.city}, {workspace.location?.state}</p><div className="mt-4 flex items-center justify-between"><span className="font-bold text-slate-900">₹{Number(workspace.pricing?.monthly || 0).toLocaleString("en-IN")}<span className="ml-1 text-xs font-normal text-slate-500">/ month</span></span><span className="text-sm font-semibold text-blue-600">View details</span></div></div></Link><div className="border-t border-slate-100 px-5 py-3"><button type="button" onClick={() => removeFavorite(workspace._id)} className="inline-flex items-center gap-2 text-sm font-semibold text-rose-600 hover:text-rose-700"><Trash2 size={16} />Remove favorite</button></div></article>)}</div>}
      </section>
    </main>
  );
}
