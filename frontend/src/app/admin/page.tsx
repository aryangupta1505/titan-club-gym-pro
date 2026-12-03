"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Dumbbell,
  Plus,
  Trash2,
  LogOut,
  ExternalLink,
  Check,
  Lock,
  Users,
  UserPlus,
  MessageCircle,
  Sparkles,
  Download,
  Pencil,
  X,
} from "lucide-react";
import type {
  Coach,
  GymProItem,
  GymSettings,
  TrialLead,
} from "@backend/gymProService";

const CATEGORIES = [
  "Memberships",
  "Personal Training",
  "Group Classes",
  "Supplements & Gear",
];

type Tab = "leads" | "plans" | "coaches" | "promo";

export default function TitanProAdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<Tab>("leads");
  const [leads, setLeads] = useState<TrialLead[]>([]);
  const [leadFilter, setLeadFilter] = useState<string>("All");
  const [items, setItems] = useState<GymProItem[]>([]);
  const [editingItem, setEditingItem] = useState<GymProItem | null>(null);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [settings, setSettings] = useState<GymSettings>({
    promo_banner: "",
    is_open_now: true,
  });
  const [toast, setToast] = useState("");

  // Add Plan
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("1 Month");
  const [badge, setBadge] = useState("Popular");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [priceEdits, setPriceEdits] = useState<Record<string, string>>({});

  // Add Coach
  const [coachName, setCoachName] = useState("");
  const [coachRole, setCoachRole] = useState("");
  const [coachExp, setCoachExp] = useState("");
  const [coachBio, setCoachBio] = useState("");
  const [coachImg, setCoachImg] = useState("");

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    const res = await fetch("/api/auth");
    const data = await res.json();
    setAuthenticated(Boolean(data.authenticated));
    if (data.authenticated) await loadAll();
  }

  async function loadAll() {
    const [lRes, pRes, cRes, sRes] = await Promise.all([
      fetch("/api/trials"),
      fetch("/api/plans"),
      fetch("/api/coaches"),
      fetch("/api/settings"),
    ]);
    const lData = await lRes.json();
    const pData = await pRes.json();
    const cData = await cRes.json();
    const sData = await sRes.json();

    setLeads(lData.leads || []);
    const loadedPlans: GymProItem[] = pData.items || [];
    setItems(loadedPlans);
    const map: Record<string, string> = {};
    loadedPlans.forEach((i) => (map[i.id] = String(i.price)));
    setPriceEdits(map);
    setCoaches(cData.coaches || []);
    if (sData.settings) setSettings(sData.settings);
  }

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const data = await res.json();
      setAuthError(data.error || "Invalid credentials");
      return;
    }
    setAuthenticated(true);
    await loadAll();
  }

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    setAuthenticated(false);
  }

  async function handleLeadStatus(id: string, status: TrialLead["status"]) {
    const res = await fetch(`/api/trials/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadAll();
      notify(`Lead ${id} updated to ${status}`);
    }
  }

  async function handleAddPlan(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !price) return;
    const res = await fetch("/api/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        category,
        price: Number(price),
        duration,
        badge,
        description,
        image_url: imageUrl,
        is_available: true,
      }),
    });
    if (res.ok) {
      setName("");
      setPrice("");
      setDuration("1 Month");
      setBadge("Popular");
      setDescription("");
      setImageUrl("");
      await loadAll();
      notify("Plan published!");
    }
  }

  async function handleSavePrice(id: string) {
    const val = Number(priceEdits[id]);
    if (Number.isNaN(val) || val < 0) return;
    const res = await fetch(`/api/plans/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: val }),
    });
    if (res.ok) {
      await loadAll();
      notify("Price updated live!");
    }
  }

  async function handleSaveEditedItem(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem) return;
    const res = await fetch(`/api/plans/${editingItem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editingItem.name,
        category: editingItem.category,
        price: Number(editingItem.price),
        duration: editingItem.duration,
        badge: editingItem.badge,
        description: editingItem.description,
      }),
    });
    if (res.ok) {
      setEditingItem(null);
      await loadAll();
      notify("Plan details updated!");
    }
  }

  async function handleTogglePlan(item: GymProItem) {
    const res = await fetch(`/api/plans/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_available: !item.is_available }),
    });
    if (res.ok) {
      await loadAll();
      notify(`${item.name} updated!`);
    }
  }

  async function handleDeletePlan(item: GymProItem) {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    const res = await fetch(`/api/plans/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAll();
      notify("Plan deleted.");
    }
  }

  async function handleAddCoach(e: React.FormEvent) {
    e.preventDefault();
    if (!coachName.trim() || !coachRole.trim()) return;
    const res = await fetch("/api/coaches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: coachName,
        role: coachRole,
        experience: coachExp,
        bio: coachBio,
        image_url: coachImg,
      }),
    });
    if (res.ok) {
      setCoachName("");
      setCoachRole("");
      setCoachExp("");
      setCoachBio("");
      setCoachImg("");
      await loadAll();
      notify("Coach added!");
    }
  }

  async function handleDeleteCoach(coach: Coach) {
    if (!window.confirm(`Remove coach "${coach.name}"?`)) return;
    const res = await fetch(`/api/coaches/${coach.id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAll();
      notify("Coach removed.");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      await loadAll();
      notify("Gym banner updated live!");
    }
  }

  function handleExportLeadsCsv() {
    const header = ["ID", "Name", "Phone", "Goal", "Date", "Slot", "Status"];
    const rows = leads.map((l) => [
      l.id,
      `"${l.name.replace(/"/g, '""')}"`,
      `"${l.phone}"`,
      `"${l.goal}"`,
      l.trial_date,
      `"${l.slot}"`,
      l.status,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "titan-trial-leads.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  if (authenticated === null) {
    return (
      <div className="min-h-screen bg-obsidian text-crisp flex items-center justify-center">
        Loading Titan Club Owner Suite...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-obsidian text-crisp flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-carbon border border-white/10 rounded-3xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-gold text-obsidian flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Titan Club CRM &amp; Admin</h1>
              <p className="text-xs text-ash">Gym Owner Dashboard</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ash mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@titanclub.in"
                className="w-full px-4 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm text-crisp focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ash mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm text-crisp focus:outline-none focus:border-gold"
              />
            </div>

            {authError && (
              <p className="text-xs text-red-400 font-medium">{authError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gold hover:bg-goldHover text-obsidian font-bold text-sm transition-colors"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 p-3.5 rounded-xl bg-obsidian border border-white/10 text-xs text-ash">
            <p className="font-semibold text-gold mb-1">Demo Credentials:</p>
            <p>Email: <code>admin@titanclub.in</code></p>
            <p>Password: <code>Titan2026</code></p>
          </div>

          <div className="mt-5 text-center">
            <Link href="/" className="text-xs font-semibold text-gold hover:underline">
              ← Back to Live Gym Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const newLeadsCount = leads.filter((l) => l.status === "New Lead").length;
  const visibleLeads =
    leadFilter === "All"
      ? leads
      : leads.filter((l) => l.status === leadFilter);

  return (
    <div className="min-h-screen bg-obsidian text-crisp">
      <header className="bg-carbon border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Dumbbell className="w-5 h-5 text-gold" />
            <span className="font-bold">Titan Club — Owner CRM</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 transition-colors"
            >
              View Live Site <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gold hover:bg-goldHover text-obsidian transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {toast && (
          <div className="px-4 py-3 rounded-xl bg-emerald-950 border border-emerald-700 text-emerald-200 text-sm font-medium">
            {toast}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-carbon p-5 rounded-2xl border border-white/10">
            <p className="text-xs text-ash">Total Trial Leads</p>
            <p className="text-3xl font-bold text-gold mt-1">{leads.length}</p>
          </div>
          <div className="bg-carbon p-5 rounded-2xl border border-white/10">
            <p className="text-xs text-ash">New Leads to Call</p>
            <p className="text-3xl font-bold text-emerald-400 mt-1">
              {newLeadsCount}
            </p>
          </div>
          <div className="bg-carbon p-5 rounded-2xl border border-white/10">
            <p className="text-xs text-ash">Active Plans &amp; Items</p>
            <p className="text-3xl font-bold mt-1">{items.length}</p>
          </div>
          <div className="bg-carbon p-5 rounded-2xl border border-white/10">
            <p className="text-xs text-ash">Active Coaches</p>
            <p className="text-3xl font-bold text-gold mt-1">{coaches.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-3 border-b border-white/10 pb-4">
          <button
            type="button"
            onClick={() => setTab("leads")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold ${
              tab === "leads"
                ? "bg-gold text-obsidian"
                : "bg-carbon text-ash hover:text-crisp border border-white/10"
            }`}
          >
            <UserPlus className="w-4 h-4" /> Free Trial Leads ({leads.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("plans")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold ${
              tab === "plans"
                ? "bg-gold text-obsidian"
                : "bg-carbon text-ash hover:text-crisp border border-white/10"
            }`}
          >
            <Dumbbell className="w-4 h-4" /> Plans &amp; Supplements
          </button>
          <button
            type="button"
            onClick={() => setTab("coaches")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold ${
              tab === "coaches"
                ? "bg-gold text-obsidian"
                : "bg-carbon text-ash hover:text-crisp border border-white/10"
            }`}
          >
            <Users className="w-4 h-4" /> Coaches ({coaches.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("promo")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold ${
              tab === "promo"
                ? "bg-gold text-obsidian"
                : "bg-carbon text-ash hover:text-crisp border border-white/10"
            }`}
          >
            <Sparkles className="w-4 h-4" /> Live Offer Banner
          </button>
        </div>

        {/* TAB 1: TRIAL LEADS CRM */}
        {tab === "leads" && (
          <section className="bg-carbon p-6 rounded-3xl border border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold">Free Trial Leads Inbox</h2>
                <p className="text-xs text-ash mt-1">
                  Every prospect who submits a free trial request on your
                  website is automatically saved here.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportLeadsCsv}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-obsidian border border-gold/40 hover:bg-gold hover:text-obsidian text-gold text-xs font-bold transition-colors shrink-0"
              >
                <Download className="w-4 h-4" /> Export Leads CSV
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-5">
              {["All", "New Lead", "Trial Booked", "Joined", "Closed"].map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setLeadFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      leadFilter === st
                        ? "bg-gold text-obsidian"
                        : "bg-obsidian text-ash border border-white/10"
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>

            <div className="space-y-4">
              {visibleLeads.map((l) => (
                <div
                  key={l.id}
                  className="p-4 rounded-2xl bg-obsidian border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-gold">{l.id}</span>
                      <h3 className="font-bold text-crisp">{l.name}</h3>
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
                          l.status === "Joined"
                            ? "bg-emerald-950 text-emerald-300"
                            : l.status === "New Lead"
                            ? "bg-amber-950 text-amber-300"
                            : l.status === "Trial Booked"
                            ? "bg-blue-950 text-blue-300"
                            : "bg-red-950 text-red-300"
                        }`}
                      >
                        {l.status}
                      </span>
                    </div>
                    <p className="text-xs text-ash mt-1">
                      Goal: {l.goal} • Date: {l.trial_date} ({l.slot}) • {l.phone}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={l.status}
                      onChange={(e) =>
                        handleLeadStatus(
                          l.id,
                          e.target.value as TrialLead["status"]
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-carbon border border-white/15 text-xs font-semibold text-crisp"
                    >
                      <option value="New Lead">New Lead</option>
                      <option value="Trial Booked">Trial Booked</option>
                      <option value="Joined">Joined</option>
                      <option value="Closed">Closed</option>
                    </select>

                    <a
                      href={`https://wa.me/${l.phone.replace(
                        /\D/g,
                        ""
                      )}?text=${encodeURIComponent(
                        `Hi ${l.name}, thanks for booking your Free Trial for ${l.goal} at Titan Athletic Club on ${l.trial_date} (${l.slot})! Our coach is ready for you.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Lead
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 2: PLANS & SUPPLEMENTS */}
        {tab === "plans" && (
          <div className="space-y-8">
            <section className="bg-carbon p-6 rounded-3xl border border-white/10">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5 text-gold" /> Add Plan or Supplement
              </h2>

              <form
                onSubmit={handleAddPlan}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-ash mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., 6-Month Transformation"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ash mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm focus:outline-none focus:border-gold"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ash mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g., 9500"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ash mb-1">
                    Duration / Pack
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="6 Months / 2kg"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ash mb-1">
                    Badge
                  </label>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    placeholder="Best Value"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ash mb-1">
                    Image URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm focus:outline-none focus:border-gold"
                  />
                </div>
                <div className="md:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-semibold text-ash mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What's included..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm focus:outline-none focus:border-gold"
                  />
                </div>
                <div className="md:col-span-2 lg:col-span-3 flex justify-end pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gold hover:bg-goldHover text-obsidian font-bold text-sm"
                  >
                    <Plus className="w-4 h-4" /> Publish Plan
                  </button>
                </div>
              </form>
            </section>

            <section className="bg-carbon p-6 rounded-3xl border border-white/10">
              <h2 className="text-xl font-bold mb-4">Manage Pricing &amp; Status</h2>
              <div className="divide-y divide-white/10">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-16 h-16 rounded-2xl object-cover bg-graphite shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-crisp">{item.name}</h3>
                          <span className="text-[11px] px-2.5 py-0.5 rounded-lg bg-obsidian text-gold border border-white/10">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-xs text-ash mt-1 line-clamp-1">
                          {item.duration} • {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-ash">₹</span>
                        <input
                          type="number"
                          min={0}
                          value={priceEdits[item.id] ?? String(item.price)}
                          onChange={(e) =>
                            setPriceEdits((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          className="w-24 px-2.5 py-1.5 rounded-lg bg-obsidian border border-white/15 text-sm font-semibold text-crisp"
                        />
                        <button
                          type="button"
                          onClick={() => handleSavePrice(item.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gold hover:bg-goldHover text-obsidian text-xs font-bold"
                        >
                          <Check className="w-3.5 h-3.5" /> Save
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setEditingItem(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-obsidian border border-white/15 hover:border-gold text-xs font-semibold text-crisp"
                      >
                        <Pencil className="w-3.5 h-3.5 text-gold" /> Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePlan(item)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          item.is_available
                            ? "bg-emerald-950 text-emerald-300 border border-emerald-700"
                            : "bg-red-950 text-red-300 border border-red-700"
                        }`}
                      >
                        {item.is_available ? "Open" : "Paused"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeletePlan(item)}
                        className="p-2 rounded-lg text-red-400 hover:bg-red-950/60"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: COACHES */}
        {tab === "coaches" && (
          <section className="bg-carbon p-6 rounded-3xl border border-white/10 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Users className="w-5 h-5 text-gold" /> Manage Coaches (
              {coaches.length})
            </h2>

            <form
              onSubmit={handleAddCoach}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-6 border-b border-white/10"
            >
              <div>
                <label className="block text-xs font-semibold text-ash mb-1">
                  Coach Name *
                </label>
                <input
                  type="text"
                  required
                  value={coachName}
                  onChange={(e) => setCoachName(e.target.value)}
                  placeholder="e.g., Amanpreet Singh"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ash mb-1">
                  Specialty / Role *
                </label>
                <input
                  type="text"
                  required
                  value={coachRole}
                  onChange={(e) => setCoachRole(e.target.value)}
                  placeholder="e.g., Strength & Mobility"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ash mb-1">
                  Experience / Certification
                </label>
                <input
                  type="text"
                  value={coachExp}
                  onChange={(e) => setCoachExp(e.target.value)}
                  placeholder="e.g., 6+ Years Exp • ACE"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-ash mb-1">
                  Short Bio
                </label>
                <input
                  type="text"
                  value={coachBio}
                  onChange={(e) => setCoachBio(e.target.value)}
                  placeholder="Specialties..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ash mb-1">
                  Photo URL (Optional)
                </label>
                <input
                  type="url"
                  value={coachImg}
                  onChange={(e) => setCoachImg(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <div className="md:col-span-2 lg:col-span-3 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gold hover:bg-goldHover text-obsidian font-bold text-sm"
                >
                  <Plus className="w-4 h-4" /> Add Coach
                </button>
              </div>
            </form>

            <div className="divide-y divide-white/10">
              {coaches.map((coach) => (
                <div
                  key={coach.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={coach.image_url}
                      alt={coach.name}
                      className="w-12 h-12 rounded-xl object-cover object-top bg-graphite shrink-0"
                    />
                    <div>
                      <p className="font-semibold text-crisp text-sm">
                        {coach.name}
                      </p>
                      <p className="text-xs text-gold">{coach.role}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCoach(coach)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-950/60"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: LIVE PROMO BANNER */}
        {tab === "promo" && (
          <section className="bg-carbon p-6 rounded-3xl border border-white/10 max-w-2xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-gold" /> Live Offer Banner &amp;
              Club Status
            </h2>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ash mb-1">
                  Hero Offer Banner Text
                </label>
                <input
                  type="text"
                  value={settings.promo_banner}
                  onChange={(e) =>
                    setSettings({ ...settings, promo_banner: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.is_open_now}
                  onChange={(e) =>
                    setSettings({ ...settings, is_open_now: e.target.checked })
                  }
                  className="accent-emerald-500 w-4 h-4"
                />
                Club is Currently Open (Green Live Pulse)
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gold hover:bg-goldHover text-obsidian font-bold text-sm"
              >
                Save Live Banner
              </button>
            </form>
          </section>
        )}
      </main>

      {editingItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingItem(null)}
        >
          <form
            onSubmit={handleSaveEditedItem}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-carbon border border-white/15 rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold">Edit Plan / Supplement</h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-ash mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={editingItem.name}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, name: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian border border-white/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-ash mb-1">Price (₹)</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={editingItem.price}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      price: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian border border-white/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-ash mb-1">Duration / Pack</label>
                <input
                  type="text"
                  value={editingItem.duration}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, duration: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian border border-white/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-ash mb-1">Badge</label>
                <input
                  type="text"
                  value={editingItem.badge}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, badge: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian border border-white/15 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-ash mb-1">Description</label>
                <input
                  type="text"
                  value={editingItem.description}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian border border-white/15 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-xl bg-obsidian text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gold hover:bg-goldHover text-obsidian text-xs font-bold"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
