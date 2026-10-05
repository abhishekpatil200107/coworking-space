import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, LoaderCircle, MapPin, Send, Users, X } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const styles = [
  { value: "QUIET", label: "Quiet / focused" },
  { value: "COLLABORATIVE", label: "Collaborative" },
  { value: "MIXED", label: "Mixed work" },
  { value: "FLEXIBLE", label: "Flexible" },
];
const emptyProfile = { teamName: "", city: "", teamSize: "", workStyles: [], bio: "", isDiscoverable: false };
const readableStyle = (style) => styles.find((item) => item.value === style)?.label || style;

function TeamMatching() {
  const [profile, setProfile] = useState(emptyProfile);
  const [matches, setMatches] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [finding, setFinding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [messageByTeam, setMessageByTeam] = useState({});
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [workingId, setWorkingId] = useState("");

  const loadConnections = useCallback(async () => {
    const { data } = await api.get("/teams/connections");
    setConnections(data.connections || []);
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data } = await api.get("/teams/profile");
        if (active && data.profile?.teamProfile) {
          setProfile({ ...emptyProfile, ...data.profile.teamProfile, workStyles: data.profile.teamProfile.workStyles || [], teamSize: data.profile.teamProfile.teamSize || "" });
        }
        if (active) await loadConnections();
      } catch (requestError) {
        if (active) setError(requestError.response?.data?.message || "Unable to load your team profile.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [loadConnections]);

  const changeField = (event) => {
    const { name, value, checked, type } = event.target;
    setProfile((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const toggleStyle = (value) => {
    setProfile((current) => ({
      ...current,
      workStyles: current.workStyles.includes(value)
        ? current.workStyles.filter((style) => style !== value)
        : [...current.workStyles, value],
    }));
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true); setError(""); setNotice("");
    try {
      const { data } = await api.put("/teams/profile", { ...profile, teamSize: profile.teamSize ? Number(profile.teamSize) : undefined });
      setProfile({ ...emptyProfile, ...data.profile.teamProfile, workStyles: data.profile.teamProfile.workStyles || [], teamSize: data.profile.teamProfile.teamSize || "" });
      setNotice(data.message || "Team profile saved.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save the team profile.");
    } finally { setSaving(false); }
  };

  const findMatches = async () => {
    setFinding(true); setError(""); setNotice("");
    try {
      const { data } = await api.get("/teams/matches");
      setMatches(data.matches || []);
      if (!data.matches?.length) setNotice("No other discoverable teams match yet. Try again later.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Complete and save your team profile before matching.");
    } finally { setFinding(false); }
  };

  const sendRequest = async (team) => {
    const message = messageByTeam[team.id] || "";
    setWorkingId(team.id); setError(""); setNotice("");
    try {
      await api.post("/teams/connections", { recipientId: team.id, message });
      setNotice(`Connection request sent to ${team.teamName}.`);
      setMessageByTeam((current) => ({ ...current, [team.id]: "" }));
      await loadConnections();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to send the connection request.");
    } finally { setWorkingId(""); }
  };

  const respond = async (connection, status) => {
    setWorkingId(connection.id); setError(""); setNotice("");
    try {
      await api.patch(`/teams/connections/${connection.id}/respond`, { status });
      await loadConnections();
      setNotice(status === "ACCEPTED" ? "Teams connected. Contact details are now visible to both teams." : "Request declined.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to respond to this request.");
    } finally { setWorkingId(""); }
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center"><LoaderCircle className="animate-spin text-blue-600" /></div>;

  return <main className="min-h-screen bg-slate-50">
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"><ArrowLeft size={16} /> Dashboard</Link>
      <div className="mt-5 flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700"><Users size={23} /></div><div><h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Find similar teams</h1><p className="mt-1 text-sm text-slate-500">Discover teams by city, size, and work style. Contact details stay private until a request is accepted.</p></div></div>
    </div></header>
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[380px_1fr] sm:px-6 lg:px-8">
      <section className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Your team profile</h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">Only your team name, city, size, work styles and description are shown to other discoverable teams.</p>
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
        <form onSubmit={saveProfile} className="mt-5 space-y-4">
          <label className="block text-sm font-medium text-slate-700">Team name<input name="teamName" maxLength="80" value={profile.teamName} onChange={changeField} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5" placeholder="e.g. Northstar Design" /></label>
          <div className="grid grid-cols-2 gap-3"><label className="block text-sm font-medium text-slate-700">City<input name="city" maxLength="100" value={profile.city} onChange={changeField} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5" placeholder="Pune" /></label><label className="block text-sm font-medium text-slate-700">Team size<input name="teamSize" type="number" min="1" max="500" value={profile.teamSize} onChange={changeField} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5" placeholder="5" /></label></div>
          <fieldset><legend className="text-sm font-medium text-slate-700">Work styles</legend><div className="mt-2 grid grid-cols-2 gap-2">{styles.map((style) => <label key={style.value} className="flex items-center gap-2 rounded-lg border border-slate-200 p-2.5 text-xs text-slate-700"><input type="checkbox" checked={profile.workStyles.includes(style.value)} onChange={() => toggleStyle(style.value)} />{style.label}</label>)}</div></fieldset>
          <label className="block text-sm font-medium text-slate-700">About your team<textarea name="bio" maxLength="500" rows="3" value={profile.bio} onChange={changeField} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5" placeholder="What kind of teams would you like to meet?" /></label>
          <label className="flex items-start gap-2 rounded-lg bg-violet-50 p-3 text-xs leading-5 text-violet-900"><input name="isDiscoverable" type="checkbox" checked={profile.isDiscoverable} onChange={changeField} className="mt-1" />Make my team visible in matching results. You can turn this off at any time.</label>
          <button type="submit" disabled={saving} className="w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{saving ? "Saving…" : "Save team profile"}</button>
          <button type="button" onClick={findMatches} disabled={finding} className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-800 hover:bg-violet-100 disabled:opacity-60">{finding ? <LoaderCircle size={16} className="animate-spin" /> : <Users size={16} />} Find similar teams</button>
        </form>
      </section>
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-bold text-slate-900">Team matches</h2><p className="mt-1 text-sm text-slate-500">Ranked by shared city, team size, and work styles.</p></div><span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">{matches.length} matches</span></div>
          {matches.length === 0 ? <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center"><Users className="mx-auto text-slate-300" size={30} /><p className="mt-3 text-sm text-slate-500">Save a discoverable team profile, then find teams with similar working preferences.</p></div> : <div className="mt-5 space-y-4">{matches.map((team) => {
            const existing = connections.find((item) => item.team.id === team.id && (item.status === "PENDING" || item.status === "ACCEPTED"));
            return <article key={team.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold text-slate-900">{team.teamName}</h3><p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><MapPin size={14} />{team.city} · {team.teamSize} {team.teamSize === 1 ? "person" : "people"}</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{team.matchScore}% compatible</span></div>
              <div className="mt-3 flex flex-wrap gap-1.5">{team.workStyles.map((style) => <span key={style} className="rounded-full bg-violet-50 px-2.5 py-1 text-xs text-violet-800">{readableStyle(style)}</span>)}</div>
              {team.bio && <p className="mt-3 text-sm leading-6 text-slate-600">{team.bio}</p>}
              {existing?.status === "ACCEPTED" ? <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Connected with {existing.team.contactName}. Contact: {existing.team.email}{existing.team.phone ? ` · ${existing.team.phone}` : ""}</p> : existing?.status === "PENDING" ? <p className="mt-4 text-sm font-medium text-amber-700">Connection request pending ({existing.direction.toLowerCase()}).</p> : <div className="mt-4 space-y-2"><textarea rows="2" maxLength="1000" value={messageByTeam[team.id] || ""} onChange={(event) => setMessageByTeam((current) => ({ ...current, [team.id]: event.target.value }))} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Introduce your team and what you hope to discuss (10–1000 characters)." /><button type="button" onClick={() => sendRequest(team)} disabled={workingId === team.id} className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-800 disabled:opacity-60">{workingId === team.id ? "Sending…" : "Request connection"}<Send size={14} /></button></div>}
            </article>;
          })}</div>}
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Connections and requests</h2>
          {connections.length === 0 ? <p className="mt-3 text-sm text-slate-500">No connection requests yet.</p> : <div className="mt-4 space-y-3">{connections.map((item) => <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"><div><p className="font-semibold text-slate-900">{item.team.teamName} <span className="ml-1 text-xs font-normal text-slate-500">{item.direction.toLowerCase()}</span></p><p className="mt-1 text-xs text-slate-500">{item.message}</p><p className="mt-1 text-xs font-medium text-slate-600">{item.status}{item.status === "ACCEPTED" ? ` · ${item.team.email}` : ""}</p></div>{item.direction === "INCOMING" && item.status === "PENDING" && <div className="flex gap-2"><button type="button" onClick={() => respond(item, "ACCEPTED")} disabled={workingId === item.id} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800"><Check size={14} />Accept</button><button type="button" onClick={() => respond(item, "DECLINED")} disabled={workingId === item.id} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"><X size={14} />Decline</button></div>}</article>)}</div>}
        </section>
        <Link to="/dashboard/smart-matching" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline">Find a workspace for your team <ArrowRight size={15} /></Link>
      </div>
    </div>
  </main>;
}

export default TeamMatching;