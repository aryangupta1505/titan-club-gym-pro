"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Calculator, ArrowRight, Flame, Activity } from "lucide-react";

export default function FitnessCalculatorClient() {
  const [weight, setWeight] = useState(75);
  const [height, setHeight] = useState(175);
  const [age, setAge] = useState(25);
  const [goal, setGoal] = useState<"Fat Loss" | "Muscle Gain" | "Maintenance">(
    "Fat Loss"
  );

  const stats = useMemo(() => {
    const hMeters = Math.max(height / 100, 1);
    const bmi = Number((weight / (hMeters * hMeters)).toFixed(1));
    let bmiLabel = "Healthy Weight";
    if (bmi < 18.5) bmiLabel = "Underweight";
    else if (bmi >= 25 && bmi < 30) bmiLabel = "Overweight";
    else if (bmi >= 30) bmiLabel = "High Body Fat Range";

    // Mifflin-St Jeor base estimate * moderate activity
    const bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    const tdee = Math.round(bmr * 1.45);
    const targetCalories =
      goal === "Fat Loss"
        ? Math.max(1400, tdee - 450)
        : goal === "Muscle Gain"
        ? tdee + 300
        : tdee;

    const proteinGrams =
      goal === "Muscle Gain"
        ? Math.round(weight * 2.0)
        : Math.round(weight * 1.7);

    const recommendedPlan =
      goal === "Fat Loss"
        ? "12-Week Transformation Pass (3 Months)"
        : goal === "Muscle Gain"
        ? "Annual Titan Black Pass + 1-on-1 Coaching"
        : "Monthly Pro Access";

    return { bmi, bmiLabel, targetCalories, proteinGrams, recommendedPlan };
  }, [weight, height, age, goal]);

  return (
    <section
      id="calculator"
      className="py-16 md:py-20 px-4 sm:px-6 max-w-6xl mx-auto"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45 }}
        className="rounded-3xl bg-carbon border border-white/10 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-7 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] font-semibold text-gold">
              <Calculator className="w-3.5 h-3.5" /> Free Fitness Tool
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-crisp mt-2">
              BMI &amp; Daily Macro Calculator
            </h2>
            <p className="text-sm text-ash mt-2">
              Adjust your stats below to see your personalized daily calorie &amp;
              protein targets before your free trial session.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ash mb-1.5">
                Weight: <span className="text-gold">{weight} kg</span>
              </label>
              <input
                type="range"
                min={40}
                max={140}
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full accent-gold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ash mb-1.5">
                Height: <span className="text-gold">{height} cm</span>
              </label>
              <input
                type="range"
                min={140}
                max={210}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full accent-gold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ash mb-1.5">
                Age: <span className="text-gold">{age} yrs</span>
              </label>
              <input
                type="range"
                min={16}
                max={70}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full accent-gold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ash mb-2">
              Your Primary Goal
            </label>
            <div className="flex flex-wrap gap-2.5">
              {(["Fat Loss", "Muscle Gain", "Maintenance"] as const).map(
                (g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGoal(g)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      goal === g
                        ? "bg-gold text-obsidian"
                        : "bg-obsidian text-ash hover:text-crisp border border-white/10"
                    }`}
                  >
                    {g}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {/* Live Result Card */}
        <div className="lg:col-span-5 bg-obsidian rounded-3xl border border-gold/30 p-6 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div>
              <p className="text-xs text-ash uppercase tracking-wider">
                Your BMI Score
              </p>
              <p className="text-4xl font-extrabold text-crisp mt-1">
                {stats.bmi}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/15 text-gold text-xs font-bold">
              <Activity className="w-3.5 h-3.5" /> {stats.bmiLabel}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-carbon border border-white/10">
              <p className="text-[11px] text-ash uppercase">Daily Calories</p>
              <p className="text-2xl font-extrabold text-gold mt-1">
                {stats.targetCalories}
                <span className="text-xs text-ash font-normal ml-1">kcal</span>
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-carbon border border-white/10">
              <p className="text-[11px] text-ash uppercase">Daily Protein</p>
              <p className="text-2xl font-extrabold text-emerald-400 mt-1">
                {stats.proteinGrams}g
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-carbon/70 border border-white/10">
            <p className="text-[11px] text-ash uppercase flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-gold" /> Recommended For You
            </p>
            <p className="text-sm font-bold text-crisp mt-1">
              {stats.recommendedPlan}
            </p>
          </div>

          <a
            href="#free-trial"
            onClick={() => {
              window.dispatchEvent(
                new CustomEvent("titan:set-goal", { detail: goal })
              );
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gold hover:bg-goldHover text-obsidian font-bold text-sm transition-colors"
          >
            Claim Free Trial for {goal} <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </motion.div>
    </section>
  );
}
