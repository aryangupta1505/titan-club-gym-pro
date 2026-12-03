"use client";

import { useEffect, useState } from "react";
import { Calendar, Clock, Target, CheckCircle2, MessageCircle } from "lucide-react";

export default function BookTrialClient() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [goal, setGoal] = useState("Fat Loss");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("Evening (6:00 PM)");
  const [saving, setSaving] = useState(false);
  const [leadId, setLeadId] = useState<string | null>(null);

  useEffect(() => {
    function handleGoalEvent(e: Event) {
      const custom = e as CustomEvent<string>;
      if (custom.detail === "Fat Loss" || custom.detail === "Muscle Gain") {
        setGoal(custom.detail);
      } else if (custom.detail === "Maintenance") {
        setGoal("General Fitness");
      }
    }
    window.addEventListener("titan:set-goal", handleGoalEvent);
    return () => window.removeEventListener("titan:set-goal", handleGoalEvent);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !date) return;
    setSaving(true);
    try {
      const res = await fetch("/api/trials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          goal,
          trial_date: date,
          slot,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setLeadId(data.lead?.id || "TR-LIVE");
      }
    } finally {
      setSaving(false);
    }
  }

  const whatsappText = encodeURIComponent(
    `Hi Titan Athletic Club! My Free Trial Ref is ${leadId}:\nName: ${name}\nPhone: ${phone}\nGoal: ${goal}\nDate: ${date}\nSlot: ${slot}`
  );

  return (
    <div
      id="free-trial"
      className="rounded-3xl bg-carbon border border-white/10 p-8 md:p-10 mt-8"
    >
      <div className="max-w-2xl">
        <span className="text-xs uppercase tracking-[0.2em] font-semibold text-gold">
          1-Day VIP Trial + Free InBody Scan
        </span>
        <h3 className="text-2xl md:text-3xl font-bold text-crisp mt-1">
          Book Your Free Trial Workout
        </h3>
        <p className="text-sm text-ash mt-2">
          Your request saves straight to our Head Coach&apos;s dashboard for
          instant slot confirmation.
        </p>
      </div>

      {leadId ? (
        <div className="mt-6 p-6 rounded-2xl bg-obsidian border border-gold/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-gold shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-crisp">
                Trial Pass Saved! Ref: <span className="text-gold">{leadId}</span>
              </p>
              <p className="text-sm text-ash mt-0.5">
                {goal} session for {name} on {date} ({slot}).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <a
              href={`https://wa.me/919876543210?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gold text-obsidian text-xs font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> Confirm on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setLeadId(null)}
              className="px-4 py-2.5 rounded-xl bg-graphite text-crisp text-xs font-semibold hover:bg-white/10 transition-colors"
            >
              Book Another
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
        >
          <div>
            <label className="block text-xs font-semibold text-ash mb-1.5">
              Your Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Gurpreet"
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm text-crisp focus:outline-none focus:border-gold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ash mb-1.5">
              Phone Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm text-crisp focus:outline-none focus:border-gold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ash mb-1.5 flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-gold" /> Fitness Goal
            </label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm text-crisp focus:outline-none focus:border-gold"
            >
              <option>Fat Loss</option>
              <option>Muscle Gain</option>
              <option>Strength &amp; Conditioning</option>
              <option>General Fitness</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ash mb-1.5 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-gold" /> Trial Date *
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm text-crisp focus:outline-none focus:border-gold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ash mb-1.5 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-gold" /> Time Slot
            </label>
            <select
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-sm text-crisp focus:outline-none focus:border-gold"
            >
              <option>Morning (7:00 AM)</option>
              <option>Afternoon (1:00 PM)</option>
              <option>Evening (6:00 PM)</option>
              <option>Night (8:30 PM)</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-5 flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-7 py-3 rounded-2xl bg-gold hover:bg-goldHover text-obsidian font-bold text-sm transition-colors disabled:opacity-60"
            >
              {saving ? "Saving Pass..." : "Claim Free Trial Pass"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
