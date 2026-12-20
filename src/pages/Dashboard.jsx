import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, Bike, CalendarDays, CheckCircle2, Clock3, IndianRupee,
  Loader2, MapPin, Package, RefreshCw, ShieldCheck, Star, Wallet,
  Wifi, WifiOff, TrendingUp,
} from "lucide-react";

const API_URL = (import.meta.env.VITE_BASIC_URL || "").replace(/\/$/, "");
const cn = (...items) => items.filter(Boolean).join(" ");

async function readJson(response) {
  const body = await response.text();
  try {
    return body ? JSON.parse(body) : {};
  } catch {
    throw new Error("The server returned an invalid response.");
  }
}

function StatCard({ icon: Icon, label, value, note, tone }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    violet: "bg-violet-50 text-violet-700",
  };
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-2xl font-black tracking-tight text-slate-900">{value}</p>
          <p className="mt-1 text-xs text-slate-400">{note}</p>
        </div>
        <div className={cn("rounded-xl p-3", tones[tone])}><Icon size={20} /></div>
      </div>
    </article>
  );
}

function Panel({ title, subtitle, icon: Icon, children }) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700"><Icon size={19} /></div>
        <div>
          <h2 className="font-bold text-slate-900">{title}</h2>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export default function Dashboard() {
  const [courier, setCourier] = useState(() => {
    try { return JSON.parse(localStorage.getItem("courierProfile") || "null"); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const isApproved = courier?.verificationStatus === "verified" &&
    courier?.isActive === true && courier?.status !== "suspended";
  const isOnline = courier?.status === "available" || courier?.status === "busy";

  const fetchCourier = useCallback(async (refresh = false) => {
    const token = localStorage.getItem("token");
    if (!token) { window.location.assign("/login"); return; }
    if (!API_URL) {
      setError("Backend API URL is not configured. Check VITE_BASIC_URL.");
      setLoading(false); setRefreshing(false); return;
    }
    try {
      refresh ? setRefreshing(true) : setLoading(true);
      setError("");
      const response = await fetch(`${API_URL}/couriers/my-application`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await readJson(response);
      if (response.status === 401) {
        ["token", "courierUser", "courierProfile"].forEach((key) => localStorage.removeItem(key));
        window.location.assign("/login"); return;
      }
      if (!response.ok || !data.success || !data.courier) {
        throw new Error(data.message || "Unable to load courier profile.");
      }
      setCourier(data.courier);
      localStorage.setItem("courierProfile", JSON.stringify(data.courier));
      if (data.courier.verificationStatus !== "verified" ||
          data.courier.isActive !== true || data.courier.status === "suspended") {
        window.location.assign("/application-status");
      }
    } catch (err) {
      setError(err.message || "Unable to load your dashboard.");
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchCourier(); }, [fetchCourier]);

  const changeAvailability = async () => {
    if (updating || !isApproved || courier?.status === "busy") return;
    const nextOnline = !isOnline;
    try {
      setUpdating(true); setError(""); setNotice("");
      const response = await fetch(
        `${API_URL}/couriers/availability/${nextOnline ? "online" : "offline"}`,
        { method: "PUT", headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      const data = await readJson(response);
      if (!response.ok || !data.success) throw new Error(data.message || "Unable to update availability.");
      const updated = data.courier
        ? { ...courier, ...data.courier }
        : { ...courier, status: nextOnline ? "available" : "offline" };
      setCourier(updated);
      localStorage.setItem("courierProfile", JSON.stringify(updated));
      setNotice(data.message || `You are now ${nextOnline ? "online" : "offline"}.`);
    } catch (err) {
      setError(err.message || "Unable to update availability.");
    } finally { setUpdating(false); }
  };

  const stats = useMemo(() => [
    { label: "Total deliveries", value: courier?.totalDeliveries ?? "—", note: "All-time deliveries", icon: Package, tone: "blue" },
    { label: "Successful deliveries", value: courier?.successfulDeliveries ?? "—", note: "Successfully completed", icon: CheckCircle2, tone: "green" },
    { label: "Courier rating", value: courier?.rating != null ? `${Number(courier.rating).toFixed(1)} / 5` : "—", note: "Current account rating", icon: Star, tone: "amber" },
    { label: "Today's earnings", value: "—", note: "Earnings API not connected", icon: Wallet, tone: "violet" },
  ], [courier]);

  if (loading) return (
    <div className="grid min-h-[60vh] place-items-center bg-slate-50">
      <div className="text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200">
          <Loader2 className="animate-spin" size={24} />
        </div>
        <p className="mt-4 text-sm font-semibold text-slate-700">Preparing your courier dashboard…</p>
        <p className="mt-1 text-xs text-slate-400">Loading your latest account status</p>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-slate-50/80 px-3 py-5 sm:px-6 sm:py-7">
      <div className="mx-auto w-full max-w-[1500px] space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-blue-600" /> OdiKart delivery partner
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
              Welcome back{courier?.name ? `, ${courier.name.split(" ")[0]}` : ""}!
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">Your delivery workspace at a glance.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 shadow-sm">
              <CalendarDays size={15} className="text-blue-600" />
              {new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "2-digit", month: "long" }).format(new Date())}
            </div>
            <button type="button" onClick={() => fetchCourier(true)} disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:border-blue-200 hover:text-blue-700 disabled:opacity-60">
              <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
        </header>

        {error && <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span><button type="button" onClick={() => fetchCourier(true)} className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-rose-700">Try again</button>
        </div>}
        {notice && <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{notice}</div>}

        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-5 text-white shadow-xl shadow-blue-200/60 sm:p-7">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-50">
                <ShieldCheck size={14} /> Verified delivery partner
              </div>
              <h2 className="mt-4 text-2xl font-black tracking-tight sm:text-3xl">Ready for your next delivery?</h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-blue-100">
                Manage your availability here. When you go online, your account can receive new delivery assignments.
              </p>
            </div>
            <div className="w-full rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md sm:max-w-sm sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={cn("grid h-11 w-11 place-items-center rounded-xl", isOnline ? "bg-emerald-400/20 text-emerald-100" : "bg-white/15 text-white")}>
                    {isOnline ? <Wifi size={21} /> : <WifiOff size={21} />}
                  </div>
                  <div><p className="text-xs font-medium text-blue-100">Your availability</p>
                    <p className="mt-0.5 text-lg font-extrabold">{courier?.status === "busy" ? "On a delivery" : isOnline ? "You're online" : "You're offline"}</p>
                  </div>
                </div>
                <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wide", isOnline ? "bg-emerald-300 text-emerald-950" : "bg-white/15 text-white")}>{courier?.status || "unknown"}</span>
              </div>
              <button type="button" onClick={changeAvailability}
                disabled={updating || !isApproved || courier?.status === "busy"}
                className={cn("mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold shadow-lg transition disabled:cursor-not-allowed disabled:opacity-60",
                  isOnline ? "bg-white text-slate-900 hover:bg-blue-50" : "bg-emerald-400 text-emerald-950 hover:bg-emerald-300")}>
                {updating ? <Loader2 size={17} className="animate-spin" /> : isOnline ? <WifiOff size={17} /> : <Wifi size={17} />}
                {updating ? "Updating status…" : isOnline ? "Go offline" : "Go online"}
              </button>
              <p className="mt-3 text-center text-[11px] leading-5 text-blue-100">
                {courier?.status === "busy" ? "Finish your active delivery before changing availability." : "Your status is saved through the courier API."}
              </p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.35fr_0.85fr]">
          <Panel title="Your delivery performance" subtitle="Live totals from your courier profile" icon={Activity}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">Successful deliveries</span><CheckCircle2 size={17} className="text-emerald-600" /></div>
                <p className="mt-3 text-3xl font-black text-slate-900">{Number(courier?.successfulDeliveries || 0).toLocaleString("en-IN")}</p>
                <p className="mt-1 text-xs text-slate-500">Completed successfully</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">Account rating</span><Star size={17} className="text-amber-500" /></div>
                <p className="mt-3 text-3xl font-black text-slate-900">{courier?.rating != null ? Number(courier.rating).toFixed(1) : "—"}<span className="ml-1 text-sm font-semibold text-slate-400">/ 5</span></p>
                <p className="mt-1 text-xs text-slate-500">Current courier rating</p>
              </div>
            </div>
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5">
              <TrendingUp size={18} className="mt-0.5 shrink-0 text-blue-700" />
              <p className="text-xs leading-5 text-blue-900">
                Earnings, weekly charts and delivery history will be populated when their backend endpoints are connected. Sample figures are not shown as real account data.
              </p>
            </div>
          </Panel>

          <Panel title="Courier profile" subtitle="Your registered delivery details" icon={Bike}>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-700"><Bike size={22} /></div>
                <div className="min-w-0"><p className="truncate font-bold text-slate-900">{courier?.name || "Courier partner"}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{courier?.vehicleType || "Vehicle not set"}{courier?.vehicleNumber ? ` · ${courier.vehicleNumber}` : ""}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 text-sm text-slate-600">
                <MapPin size={16} className="mt-0.5 shrink-0 text-blue-600" />
                <div><p className="text-xs font-semibold text-slate-500">Service areas</p>
                  <p className="mt-1 leading-5">{courier?.serviceAreas?.length ? courier.serviceAreas.join(", ") : "No service areas listed"}</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-xs font-semibold text-slate-500">Verification</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700"><CheckCircle2 size={13} /> Verified</span>
              </div>
            </div>
          </Panel>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Panel title="Earnings overview" subtitle="Your payment summary will appear here" icon={Wallet}>
            <div className="flex min-h-36 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-7 text-center">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-white text-slate-400 shadow-sm"><IndianRupee size={21} /></div>
              <p className="mt-3 text-sm font-bold text-slate-700">Earnings data not connected</p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">Daily, weekly and monthly totals can appear here after the earnings API is available.</p>
            </div>
          </Panel>
          <Panel title="Delivery activity" subtitle="Recent order information" icon={Clock3}>
            <div className="flex min-h-36 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-7 text-center">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-white text-slate-400 shadow-sm"><Package size={21} /></div>
              <p className="mt-3 text-sm font-bold text-slate-700">Activity feed not connected</p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">Assigned and completed orders can appear here when the courier order-history API is connected.</p>
            </div>
          </Panel>
        </section>

        <footer className="flex flex-col gap-2 border-t border-slate-200 pt-4 text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>OdiKart Courier Partner Portal</span>
          <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} /> Account status synced with OdiKart</span>
        </footer>
      </div>
    </main>
  );
}
