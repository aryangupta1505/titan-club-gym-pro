"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowUpRight,
  Trophy,
  Activity,
  ShieldCheck,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import type { GymSettings } from "@backend/gymProService";

interface HeroParallaxClientProps {
  settings: GymSettings;
}

export default function HeroParallaxClient({
  settings,
}: HeroParallaxClientProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const imageOpacity = useTransform(scrollYProgress, [0, 0.65, 1], [0.85, 0.28, 0]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);
  const textY = useTransform(scrollYProgress, [0, 0.7], [0, -60]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  return (
    <>
      <section ref={containerRef} className="relative h-[145vh] bg-obsidian">
        <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center">
          <motion.div
            style={{ opacity: imageOpacity, scale: imageScale }}
            className="absolute inset-0 z-0"
          >
            <img
              src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1800&q=85"
              alt="Titan Athletic Club gym floor"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-obsidian/75 via-obsidian/55 to-obsidian" />
          </motion.div>

          <motion.div
            style={{ y: textY, opacity: textOpacity }}
            className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 w-full pt-14"
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="max-w-3xl"
            >
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-obsidian/75 backdrop-blur-md border border-white/15 text-xs font-semibold text-emerald-400">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      settings.is_open_now
                        ? "bg-emerald-400 animate-pulse"
                        : "bg-red-400"
                    }`}
                  />
                  {settings.is_open_now
                    ? "Open Today • 5:00 AM – 11:00 PM"
                    : "Closed Right Now"}
                </span>

                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gold/15 border border-gold/40 text-xs font-semibold text-gold">
                  <Trophy className="w-3.5 h-3.5" /> 400+ Local Transformations
                </span>
              </div>

              <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.04] text-crisp">
                Build Real <span className="text-gold">Strength.</span> Own
                Every Rep.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-crisp/85 max-w-2xl leading-relaxed">
                Calculate your daily calorie &amp; protein targets, explore
                transparent memberships, order lab-tested supplements, and claim
                your 1-on-1 trial workout.
              </p>

              {/* Live Gym Offer Pill */}
              <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-carbon/90 border border-gold/30 text-xs sm:text-sm text-crisp">
                <Sparkles className="w-4 h-4 text-gold shrink-0" />
                <span>{settings.promo_banner}</span>
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="#free-trial"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gold hover:bg-goldHover text-obsidian font-bold text-sm shadow-lg shadow-gold/25 transition-all hover:scale-[1.02]"
                >
                  Claim Free Trial Pass <ArrowUpRight className="w-4 h-4" />
                </a>
                <a
                  href="#calculator"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-obsidian/75 backdrop-blur-md border border-white/20 hover:border-gold text-crisp font-semibold text-sm transition-colors"
                >
                  Check BMI &amp; Macro Plan
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="mt-12 hidden sm:flex items-center gap-2 text-xs text-ash uppercase tracking-widest"
            >
              <ChevronDown className="w-4 h-4 text-gold animate-bounce" />
              Scroll for BMI calculator &amp; plans
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Value Strip */}
      <section className="relative z-20 bg-obsidian border-t border-white/10 pt-12 pb-4 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: Activity,
              title: "Free InBody Composition Scan",
              desc: "Track muscle mass, body fat %, and metabolic rate every month.",
            },
            {
              icon: Trophy,
              title: "Proven 12-Week Transformations",
              desc: "Structured coaching + practical Indian vegetarian/non-veg diets.",
            },
            {
              icon: ShieldCheck,
              title: "100% Authentic Supplements",
              desc: "In-club verified whey & creatine with instant pickup cart.",
            },
          ].map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className="p-5 rounded-2xl bg-carbon border border-white/15 shadow-xl flex items-start gap-3.5"
              >
                <Icon className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm text-crisp">{card.title}</p>
                  <p className="text-xs text-ash mt-1">{card.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </>
  );
}
