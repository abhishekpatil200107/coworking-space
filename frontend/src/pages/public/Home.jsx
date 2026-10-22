import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Compass,
  LoaderCircle,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
  Zap,
} from "lucide-react";
import api from "../../services/api";

const HERO_IMAGE = "/images/workspace-hero.webp";
const typeLabels = {
  HOT_DESK: "Hot desk",
  DEDICATED_DESK: "Dedicated desk",
  PRIVATE_CABIN: "Private cabin",
  MEETING_ROOM: "Meeting room",
  VIRTUAL_OFFICE: "Virtual office",
};

const formatPrice = (amount) => {
  const value = Number(amount);
  return Number.isFinite(value) && value > 0
    ? `₹${value.toLocaleString("en-IN")}`
    : "Contact owner";
};

function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [workspaces, setWorkspaces] = useState([]);
  const [loadingSpaces, setLoadingSpaces] = useState(true);
  const [spacesError, setSpacesError] = useState(false);
  const [criteria, setCriteria] = useState({ city: "", teamSize: "", type: "" });

  useEffect(() => {
    let active = true;
    api.get("/workspaces")
      .then(({ data }) => {
        if (active) setWorkspaces(data?.workspaces || []);
      })
      .catch(() => {
        if (active) setSpacesError(true);
      })
      .finally(() => {
        if (active) setLoadingSpaces(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!location.hash) return undefined;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.hash]);

  const uniqueCities = new Set(workspaces.map((space) => space.location?.city?.trim()).filter(Boolean)).size;
  const featuredSpaces = workspaces.slice(0, 3);

  const updateCriteria = (event) => {
    const { name, value } = event.target;
    setCriteria((current) => ({ ...current, [name]: value }));
  };

  const searchSpaces = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (criteria.city.trim()) params.set("city", criteria.city.trim());
    if (criteria.teamSize) params.set("minCapacity", criteria.teamSize);
    if (criteria.type) params.set("workspaceType", criteria.type);
    const query = params.toString();
    navigate(query ? `/spaces?${query}` : "/spaces");
  };

  return (
    <div className="home-page overflow-hidden text-slate-900">
      <section className="home-hero relative isolate border-b border-slate-200/70">
        <div className="hero-grid-pattern pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute -left-20 top-10 -z-10 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-0 -z-10 h-72 w-72 rounded-full bg-teal-300/25 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-blue-700 shadow-sm backdrop-blur">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white"><Sparkles size={11} /></span> Workspace discovery, made simpler
            </div>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.06] tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-[3.8rem]">
              Find a place where your team can <span className="text-gradient">do its best work.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Compare coworking spaces by location, team size, budget, amenities and availability. Keep discovery, enquiries and booking requests in one place.
            </p>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-slate-600">
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-600" /> Approved listings</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-600" /> Clear workspace details</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-600" /> Live availability checks</span>
            </div>

            <form onSubmit={searchSpaces} className="glass-card mt-9 rounded-3xl p-4 sm:p-6">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-slate-900">Start with what you need</h2>
                  <p className="mt-1 text-sm text-slate-500">Filter real listings in a few seconds.</p>
                </div>
                <span className="public-brand-mark hidden h-11 w-11 items-center justify-center rounded-2xl text-white sm:flex"><Search size={19} /></span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">City</span>
                  <span className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-3.5 py-3 shadow-xs transition focus-within:border-blue-400 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(66,89,227,0.12)]">
                    <MapPin size={17} className="shrink-0 text-slate-400" />
                    <input name="city" value={criteria.city} onChange={updateCriteria} placeholder="Pune, Mumbai…" className="min-w-0 w-full bg-transparent text-sm outline-none placeholder:text-slate-400" />
                  </span>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">People</span>
                  <span className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-3.5 py-3 shadow-xs transition focus-within:border-blue-400 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(66,89,227,0.12)]">
                    <Users size={17} className="shrink-0 text-slate-400" />
                    <input name="teamSize" type="number" min="1" value={criteria.teamSize} onChange={updateCriteria} placeholder="Team size" className="min-w-0 w-full bg-transparent text-sm outline-none placeholder:text-slate-400" />
                  </span>
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Workspace type</span>
                  <select name="type" value={criteria.type} onChange={updateCriteria} className="w-full rounded-xl border border-slate-200 bg-white/80 px-3.5 py-3 text-sm text-slate-700 shadow-xs outline-none transition focus:border-blue-400 focus:bg-white">
                    <option value="">Any type</option>
                    {Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
              </div>
              <button type="submit" className="public-primary-button mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">
                <Search size={17} /> Search spaces <ArrowRight size={16} />
              </button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-400"><ShieldCheck size={14} /> Browse approved spaces and check their latest availability.</p>
            </form>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="absolute -inset-4 -z-10 rounded-[2.4rem] bg-gradient-to-br from-blue-300/50 via-violet-200/40 to-teal-200/50 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] bg-slate-200 shadow-2xl ring-1 ring-white/60">
              <img src={HERO_IMAGE} alt="Bright, modern coworking workspace with shared desks" className="h-[340px] w-full object-cover sm:h-[470px] lg:h-[570px]" fetchPriority="high" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/5 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">A better fit starts here</p>
                <p className="mt-2 max-w-md text-2xl font-semibold tracking-tight sm:text-3xl">Room to focus. Space to grow.</p>
                <Link to="/spaces" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-blue-100">Explore available spaces <ArrowUpRight size={16} /></Link>
              </div>
              <div className="glass-card float-slow absolute right-4 top-4 hidden items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-slate-700 sm:flex"><span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" /></span> Listings checked live</div>
              <div className="glass-card float-slower absolute left-4 top-[42%] hidden items-center gap-3 rounded-2xl px-4 py-3 sm:flex"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white"><Zap size={17} /></span><span><span className="block text-xs font-bold text-slate-900">Smart matching</span><span className="block text-[11px] text-slate-500">Ranked to your needs</span></span></div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Current listings summary" className="relative z-10 -mt-px border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-slate-200 px-4 sm:px-6 md:grid-cols-4 md:divide-y-0 lg:px-8">
          <div className="px-4 py-5 sm:px-6 sm:py-6"><p className="font-display text-3xl font-extrabold tracking-tight text-slate-900">{loadingSpaces || spacesError ? "—" : workspaces.length}</p><p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">Approved listings</p></div>
          <div className="px-4 py-5 sm:px-6 sm:py-6"><p className="font-display text-3xl font-extrabold tracking-tight text-slate-900">{loadingSpaces || spacesError ? "—" : uniqueCities}</p><p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">Cities represented</p></div>
          <div className="px-4 py-5 sm:px-6 sm:py-6"><p className="flex items-center gap-2 text-base font-semibold text-slate-900"><Zap size={18} className="text-blue-700" /> Smart matching</p><p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">Rank spaces by your needs</p></div>
          <div className="px-4 py-5 sm:px-6 sm:py-6"><p className="flex items-center gap-2 text-base font-semibold text-slate-900"><CalendarCheck size={18} className="text-emerald-700" /> Booking requests</p><p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">Follow updates in your account</p></div>
        </div>
      </section>

      <section id="spaces" className="scroll-mt-24 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Discover</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Recently approved spaces</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">Explore genuine listings with the details that matter before you send an enquiry.</p>
            </div>
            <Link to="/spaces" className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900">Browse all spaces <ChevronRight size={17} /></Link>
          </div>
          {loadingSpaces ? (
            <div className="mt-10 flex min-h-52 items-center justify-center border-y border-slate-200 text-sm text-slate-500"><LoaderCircle size={20} className="mr-2 animate-spin text-blue-700" /> Loading current listings…</div>
          ) : spacesError ? (
            <div className="mt-10 border-y border-slate-200 py-10 text-center"><p className="font-semibold text-slate-800">Listings are temporarily unavailable.</p><p className="mt-2 text-sm text-slate-500">You can still try the full spaces directory.</p><Link to="/spaces" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Open directory <ArrowRight size={15} /></Link></div>
          ) : featuredSpaces.length === 0 ? (
            <div className="mt-10 border-y border-slate-200 py-10 text-center"><p className="font-semibold text-slate-800">New workspaces are on the way.</p><p className="mt-2 text-sm text-slate-500">Explore the directory to check for the latest listings.</p><Link to="/spaces" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Open directory <ArrowRight size={15} /></Link></div>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {featuredSpaces.map((space) => {
                const city = [space.location?.city, space.location?.state].filter(Boolean).join(", ") || "Location not provided";
                const image = space.images?.[0] || HERO_IMAGE;
                const type = typeLabels[space.workspaceType] || space.workspaceType || "Workspace";
                const status = space.availability === "LIMITED" ? "Limited availability" : space.availability === "FULL" ? "Currently full" : "Available";
                return (
                  <article key={space._id} className="home-listing-card group overflow-hidden rounded-3xl border border-slate-200 bg-white">
                    <Link to={`/spaces/${space._id}`} className="block">
                      <div className="relative h-56 overflow-hidden bg-slate-100 after:absolute after:inset-0 after:bg-gradient-to-t after:from-slate-950/25 after:to-transparent">
                        <img src={image} alt={space.name} onError={(event) => { event.currentTarget.src = HERO_IMAGE; }} className="h-full w-full object-cover" loading="lazy" />
                        <span className="absolute left-3 top-3 z-10 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur">{type}</span>
                        <span className={`absolute right-3 top-3 z-10 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm backdrop-blur ${space.availability === "FULL" ? "bg-slate-900/90 text-white" : "bg-emerald-50 text-emerald-800"}`}>{status}</span>
                      </div>
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0"><h3 className="truncate text-lg font-semibold text-slate-900 group-hover:text-blue-800">{space.name}</h3><p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><MapPin size={14} className="shrink-0" />{city}</p></div>
                          <ArrowUpRight size={18} className="shrink-0 text-slate-400 transition group-hover:text-blue-700" />
                        </div>
                        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-600">
                          <span className="inline-flex items-center gap-1.5"><Users size={15} />{space.capacity || "—"} seats</span>
                          {space.area ? <span>{space.area} sq ft</span> : null}
                          {space.amenities?.length ? <span className="inline-flex items-center gap-1.5"><Wifi size={14} />{space.amenities.length} amenities</span> : null}
                        </div>
                        <div className="mt-4 flex items-end justify-between gap-3"><div><span className="font-display text-xl font-extrabold text-slate-950">{formatPrice(space.pricing?.monthly)}</span>{Number(space.pricing?.monthly) > 0 && <span className="ml-1 text-xs text-slate-500">/ month</span>}</div><span className="text-xs font-semibold text-blue-700">View details <span aria-hidden="true">→</span></span></div>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="work-settings-heading" className="relative overflow-hidden bg-[#0d1530] py-16 text-white sm:py-24">
        <div className="pointer-events-none absolute -right-28 -top-40 h-[30rem] w-[30rem] rounded-full bg-blue-500/25 blur-3xl" /><div className="pointer-events-none absolute -left-32 bottom-0 h-[26rem] w-[26rem] rounded-full bg-teal-400/15 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.19em] text-blue-300">Space to do your best work</p><h2 id="work-settings-heading" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Different days call for different spaces.</h2></div>
            <Link to="/spaces" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10">Find your work setting <ArrowRight size={16} /></Link>
          </div>
          <div className="grid gap-4 md:grid-cols-12 md:grid-rows-[220px_220px]">
            <Link to="/spaces?workspaceType=HOT_DESK" className="group relative min-h-[300px] overflow-hidden rounded-3xl bg-slate-800 ring-1 ring-white/10 md:col-span-7 md:row-span-2 md:min-h-0">
              <img src="/images/workspace-collaboration.webp" alt="People working together at shared desks in a coworking space" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]" loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = HERO_IMAGE; }} />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8"><span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm">Shared work</span><h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Bring your ideas to a shared table.</h3><span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-white/90">Browse hot desks <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span></div>
            </Link>
            <Link to="/spaces" className="group relative min-h-[240px] overflow-hidden rounded-3xl bg-slate-800 ring-1 ring-white/10 md:col-span-5 md:min-h-0">
              <img src="/images/workspace-lounge.webp" alt="Light-filled coworking lounge with plants and comfortable seating" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]" loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = HERO_IMAGE; }} />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/5 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6"><span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-200">A change of scene</span><h3 className="mt-2 text-xl font-semibold">Find room to reset and refocus.</h3><span className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-white/90">Explore the directory <ArrowRight size={15} /></span></div>
            </Link>
            <Link to="/spaces" className="group relative min-h-[240px] overflow-hidden rounded-3xl bg-slate-800 ring-1 ring-white/10 md:col-span-5 md:min-h-0">
              <img src={HERO_IMAGE} alt="A team sharing a table inside a modern coworking space" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6"><span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-200">Room for the team</span><h3 className="mt-2 text-xl font-semibold">Make space for focused collaboration.</h3><span className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-white/90">View available spaces <ArrowRight size={15} /></span></div>
            </Link>
          </div>
          <p className="mt-4 text-xs leading-5 text-slate-400">Illustrative workspace photography. Listing details and availability are shown on each individual workspace page.</p>
        </div>
      </section>

      <section id="about" className="scroll-mt-24 border-y border-slate-200/70 bg-white/60 py-16 backdrop-blur sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.88fr_1.12fr] lg:items-center lg:gap-20">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">About SmartSpace</p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">A clearer way to choose where work happens.</h2>
              <p className="mt-5 text-base leading-7 text-slate-600">Finding a workspace can mean balancing team size, location, area, budget, amenities and availability at once. SmartSpace brings those details together so people can compare approved listings and make a more informed choice.</p>
              <p className="mt-4 text-base leading-7 text-slate-600">The platform also gives space owners a place to publish listings, manage availability and respond to booking requests, helping both sides keep the process organized.</p>
              <Link to="/spaces" className="public-primary-button mt-7 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white">Explore the directory <ArrowRight size={16} /></Link>
            </div>
            <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lg"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-100 text-blue-800"><Compass size={20} /></div><h3 className="mt-4 font-semibold text-slate-900">Discover with purpose</h3><p className="mt-2 text-sm leading-6 text-slate-600">Filter by city, workspace type, team size, area, budget and amenities.</p></div>
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lg"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-800"><Zap size={20} /></div><h3 className="mt-4 font-semibold text-slate-900">Match your requirements</h3><p className="mt-2 text-sm leading-6 text-slate-600">Use smart matching to rank options against your stated preferences.</p></div>
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lg"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800"><ShieldCheck size={20} /></div><h3 className="mt-4 font-semibold text-slate-900">Review clear details</h3><p className="mt-2 text-sm leading-6 text-slate-600">Compare pricing, capacity, space information, amenities and availability.</p></div>
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lg"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-800"><Users size={20} /></div><h3 className="mt-4 font-semibold text-slate-900">Coordinate in one place</h3><p className="mt-2 text-sm leading-6 text-slate-600">Send booking requests and enquiries, then follow updates from your account.</p></div>
            </div>
          </div>
          <div className="mt-14 border-t border-slate-200 pt-8 sm:mt-16 sm:pt-10">
            <div className="grid gap-6 md:grid-cols-[0.8fr_1.2fr] md:items-start">
              <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Made for the people who use workspaces</p><h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">From a single desk to a growing team.</h3></div>
              <p className="max-w-3xl text-sm leading-7 text-slate-600">Freelancers and remote workers can explore flexible desks. Startups and teams can compare capacity and facilities. Space owners can list their spaces and manage requests through role-based dashboards.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">How it works</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">From search to request, in three steps.</h2></div>
            <p className="max-w-md text-sm leading-6 text-slate-600">Keep the process transparent and follow each update from your account.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { n: "01", title: "Set your requirements", body: "Choose location, team size, budget, area, space type and amenities." },
              { n: "02", title: "Compare suitable spaces", body: "Review matching listings and check their pricing, capacity and availability." },
              { n: "03", title: "Send a request", body: "Submit a booking request or enquiry and track the response from your dashboard." },
            ].map((step) => <div key={step.n} className="group relative flex gap-4 overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lg md:p-7"><span className="font-display text-4xl font-extrabold leading-none text-gradient">{step.n}</span><div><h3 className="font-semibold text-slate-900">{step.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{step.body}</p></div></div>)}
          </div>
        </div>
      </section>

      <section id="contact" className="relative scroll-mt-24 overflow-hidden bg-gradient-to-br from-[#2a3582] via-[#1d2766] to-[#0d1530] py-16 text-white sm:py-24"><div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-violet-400/25 blur-3xl" /><div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-teal-300/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-300">Get in touch</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Ready to find a space that fits?</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">Browse the directory to contact a workspace owner through a listing, or create an account to manage bookings and enquiries. Owners can register and submit a space for review.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link to="/spaces" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50">Explore spaces <ArrowRight size={16} /></Link>
            <Link to="/register" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">Create an account <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

    </div>
  );
}

export default Home;
