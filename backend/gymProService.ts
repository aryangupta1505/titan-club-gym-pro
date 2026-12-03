import fs from "fs/promises";
import os from "os";
import path from "path";

export interface GymProItem {
  id: string;
  name: string;
  category: string;
  price: number;
  duration: string;
  description: string;
  image_url: string;
  badge: string;
  is_available: boolean;
}

export interface Coach {
  id: string;
  name: string;
  role: string;
  experience: string;
  image_url: string;
  bio: string;
}

export interface TrialLead {
  id: string;
  name: string;
  phone: string;
  goal: string;
  trial_date: string;
  slot: string;
  status: "New Lead" | "Trial Booked" | "Joined" | "Closed";
  created_at: string;
}

export interface GymSettings {
  promo_banner: string;
  is_open_now: boolean;
}

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url, key };
}

async function supabaseRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T | null> {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(`${cfg.url}/rest/v1/${endpoint}`, {
      ...options,
      cache: "no-store",
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
    if (!res.ok) return null;
    if (res.status === 204) return null;
    const text = await res.text();
    return text ? (JSON.parse(text) as T) : null;
  } catch {
    return null;
  }
}

const DB_DIR = path.resolve(process.cwd(), "..", "database");
const TMP_DB_DIR = path.join(os.tmpdir(), "titan-club-db");

async function readJson<T>(fileName: string, fallback: T): Promise<T> {
  try {
    const tmpRaw = await fs.readFile(path.join(TMP_DB_DIR, fileName), "utf-8");
    return JSON.parse(tmpRaw) as T;
  } catch {
    try {
      const raw = await fs.readFile(path.join(DB_DIR, fileName), "utf-8");
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }
}

async function writeJson<T>(fileName: string, data: T): Promise<void> {
  const serialized = JSON.stringify(data, null, 2);
  try {
    await fs.writeFile(path.join(DB_DIR, fileName), serialized, "utf-8");
  } catch {
    await fs.mkdir(TMP_DB_DIR, { recursive: true });
    await fs.writeFile(path.join(TMP_DB_DIR, fileName), serialized, "utf-8");
  }
}

export async function getGymItems(): Promise<GymProItem[]> {
  const remote = await supabaseRequest<GymProItem[]>(
    "gym_items?select=*&order=created_at.desc"
  );
  if (remote) return remote;
  return readJson<GymProItem[]>("plans.json", []);
}

export async function addGymItem(
  input: Omit<GymProItem, "id">
): Promise<GymProItem> {
  const payload = {
    name: input.name.trim(),
    category: input.category.trim(),
    price: Number(input.price),
    duration: input.duration.trim() || "1 Month",
    description: input.description.trim(),
    image_url:
      input.image_url.trim() ||
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80",
    badge: input.badge.trim() || "Popular",
    is_available: Boolean(input.is_available),
  };

  const remote = await supabaseRequest<GymProItem[]>("gym_items", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(payload),
  });
  if (remote && remote[0]) return remote[0];

  const items = await getGymItems();
  const created: GymProItem = { id: Date.now().toString(), ...payload };
  items.unshift(created);
  await writeJson("plans.json", items);
  return created;
}

export async function updateGymItem(
  id: string,
  updates: Partial<Omit<GymProItem, "id">>
): Promise<GymProItem | null> {
  const remote = await supabaseRequest<GymProItem[]>(
    `gym_items?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(updates),
    }
  );
  if (remote && remote[0]) return remote[0];

  const items = await getGymItems();
  const idx = items.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  const current = items[idx];
  const updated: GymProItem = {
    ...current,
    ...updates,
    price: updates.price !== undefined ? Number(updates.price) : current.price,
  };
  items[idx] = updated;
  await writeJson("plans.json", items);
  return updated;
}

export async function deleteGymItem(id: string): Promise<boolean> {
  if (getSupabaseConfig()) {
    const res = await supabaseRequest<unknown[]>(
      `gym_items?id=eq.${encodeURIComponent(id)}`,
      { method: "DELETE", headers: { Prefer: "return=representation" } }
    );
    if (res) return true;
  }

  const items = await getGymItems();
  const filtered = items.filter((i) => i.id !== id);
  if (filtered.length === items.length) return false;
  await writeJson("plans.json", filtered);
  return true;
}

export async function getCoaches(): Promise<Coach[]> {
  const remote = await supabaseRequest<Coach[]>(
    "coaches?select=*&order=created_at.asc"
  );
  if (remote) return remote;
  return readJson<Coach[]>("coaches.json", []);
}

export async function addCoach(input: Omit<Coach, "id">): Promise<Coach> {
  const payload = {
    name: input.name.trim(),
    role: input.role.trim(),
    experience: input.experience.trim() || "Certified Coach",
    image_url:
      input.image_url.trim() ||
      "https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=800&q=80",
    bio: input.bio.trim(),
  };

  const remote = await supabaseRequest<Coach[]>("coaches", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(payload),
  });
  if (remote && remote[0]) return remote[0];

  const coaches = await getCoaches();
  const created: Coach = { id: Date.now().toString(), ...payload };
  coaches.push(created);
  await writeJson("coaches.json", coaches);
  return created;
}

export async function deleteCoach(id: string): Promise<boolean> {
  if (getSupabaseConfig()) {
    const res = await supabaseRequest<unknown[]>(
      `coaches?id=eq.${encodeURIComponent(id)}`,
      { method: "DELETE", headers: { Prefer: "return=representation" } }
    );
    if (res) return true;
  }

  const coaches = await getCoaches();
  const filtered = coaches.filter((c) => c.id !== id);
  if (filtered.length === coaches.length) return false;
  await writeJson("coaches.json", filtered);
  return true;
}

export async function getTrialLeads(): Promise<TrialLead[]> {
  const remote = await supabaseRequest<TrialLead[]>(
    "trial_leads?select=*&order=created_at.desc"
  );
  if (remote) return remote;
  return readJson<TrialLead[]>("trials.json", []);
}

export async function createTrialLead(
  input: Omit<TrialLead, "id" | "status" | "created_at">
): Promise<TrialLead> {
  const payload = {
    name: input.name.trim(),
    phone: input.phone.trim(),
    goal: input.goal,
    trial_date: input.trial_date,
    slot: input.slot,
    status: "New Lead" as const,
  };

  const remote = await supabaseRequest<TrialLead[]>("trial_leads", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(payload),
  });
  if (remote && remote[0]) return remote[0];

  const leads = await getTrialLeads();
  const created: TrialLead = {
    id: "TR-" + Date.now().toString().slice(-4),
    ...payload,
    created_at: new Date().toISOString(),
  };
  leads.unshift(created);
  await writeJson("trials.json", leads);
  return created;
}

export async function updateTrialLeadStatus(
  id: string,
  status: TrialLead["status"]
): Promise<TrialLead | null> {
  const remote = await supabaseRequest<TrialLead[]>(
    `trial_leads?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ status }),
    }
  );
  if (remote && remote[0]) return remote[0];

  const leads = await getTrialLeads();
  const idx = leads.findIndex((l) => l.id === id);
  if (idx === -1) return null;
  leads[idx] = { ...leads[idx], status };
  await writeJson("trials.json", leads);
  return leads[idx];
}

export async function getGymSettings(): Promise<GymSettings> {
  const remote = await supabaseRequest<GymSettings[]>(
    "gym_settings?id=eq.1&select=*"
  );
  if (remote && remote[0]) return remote[0];

  return readJson<GymSettings>("settings.json", {
    promo_banner:
      "Winter Transformation Offer • Zero Joining Fee + Free InBody Scan",
    is_open_now: true,
  });
}

export async function updateGymSettings(
  updates: Partial<GymSettings>
): Promise<GymSettings> {
  const current = await getGymSettings();
  const next = { ...current, ...updates };

  const remote = await supabaseRequest<GymSettings[]>(
    "gym_settings?on_conflict=id",
    {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify({ id: 1, ...next }),
    }
  );
  if (remote && remote[0]) return remote[0];

  await writeJson("settings.json", next);
  return next;
}
