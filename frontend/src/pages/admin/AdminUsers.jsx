import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, LoaderCircle, Search, ShieldCheck, UserRound, Users } from "lucide-react";
import api from "../../services/api";

const roleLabel = (role) => role === "SPACE_OWNER" ? "Space owner" : "User";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [workingId, setWorkingId] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/admin/users", { params: { search, role, status, limit: 50 } });
      setUsers(data.users || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load platform users.");
    } finally {
      setLoading(false);
    }
  }, [search, role, status]);

  useEffect(() => { const timer = setTimeout(loadUsers, 250); return () => clearTimeout(timer); }, [loadUsers]);

  const toggleStatus = async (user) => {
    try {
      setWorkingId(user._id);
      const { data } = await api.patch(`/admin/users/${user._id}/status`, { isActive: !user.isActive });
      setUsers((current) => current.map((item) => item._id === user._id ? data.user : item));
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update account status.");
    } finally { setWorkingId(""); }
  };

  return <div className="min-h-screen bg-slate-50">
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/admin" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"><ArrowLeft size={17} /> Admin dashboard</Link>
      <div className="mt-5 flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><Users size={23} /></div><div><h1 className="text-3xl font-bold text-slate-900">Platform users</h1><p className="mt-1 text-sm text-slate-500">Search users and space owners; manage account access.</p></div></div>
    </div></header>
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_180px_160px]">
        <label className="relative"><span className="sr-only">Search users</span><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or phone" className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500" /></label>
        <select aria-label="Filter by role" value={role} onChange={(event) => setRole(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 text-sm"><option value="">All roles</option><option value="USER">Users</option><option value="SPACE_OWNER">Space owners</option></select>
        <select aria-label="Filter by account status" value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 text-sm"><option value="">All statuses</option><option value="active">Active</option><option value="disabled">Disabled</option></select>
      </section>
      {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? <div className="flex min-h-52 items-center justify-center"><LoaderCircle className="animate-spin text-blue-600" size={30}/></div> : users.length ? <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Account</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Joined</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Access</th></tr></thead><tbody className="divide-y divide-slate-100">{users.map((user) => <tr key={user._id}><td className="px-5 py-4"><div className="font-semibold text-slate-900">{user.name}</div><div className="text-xs text-slate-500">{user.email}{user.phone ? ` · ${user.phone}` : ""}</div></td><td className="px-5 py-4"><span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700"><UserRound size={13}/>{roleLabel(user.role)}</span></td><td className="px-5 py-4 text-slate-600">{new Date(user.createdAt).toLocaleDateString()}</td><td className="px-5 py-4"><span className={user.isActive ? "text-emerald-700" : "text-red-700"}>{user.isActive ? "Active" : "Disabled"}</span></td><td className="px-5 py-4"><button type="button" disabled={workingId === user._id} onClick={() => toggleStatus(user)} className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-60 ${user.isActive ? "bg-red-50 text-red-700 hover:bg-red-100" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}>{workingId === user._id ? "Saving…" : user.isActive ? "Disable" : "Enable"}</button></td></tr>)}</tbody></table></div> : <div className="px-6 py-16 text-center"><ShieldCheck className="mx-auto text-slate-300" size={34}/><h2 className="mt-3 font-semibold text-slate-800">No accounts found</h2><p className="mt-1 text-sm text-slate-500">Try changing your filters.</p></div>}
      </section>
    </main>
  </div>;
}
export default AdminUsers;