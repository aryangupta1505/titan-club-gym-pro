import Link from "next/link";
import {
  Dumbbell,
  MapPin,
  Clock,
  Phone,
  ArrowUpRight,
  Award,
  TrendingUp,
} from "lucide-react";
import {
  getCoaches,
  getGymItems,
  getGymSettings,
} from "@backend/gymProService";
import HeroParallaxClient from "@/components/HeroParallaxClient";
import FitnessCalculatorClient from "@/components/FitnessCalculatorClient";
import GymProCatalogClient from "@/components/GymProCatalogClient";
import BookTrialClient from "@/components/BookTrialClient";

export const dynamic = "force-dynamic";

const TRANSFORMATIONS = [
  {
    member: "Manpreet Gill",
    result: "-14 kg Fat Loss in 12 Weeks",
    program: "12-Week Transformation Pass + Coach Vikram",
    quote:
      "The BMI tracker and weekly coach check-ins kept me consistent without starving myself.",
  },
  {
    member: "Riya Sharma",
    result: "+5 kg Lean Muscle & Core Strength",
    program: "1-on-1 Dedicated Coaching",
    quote:
      "My back pain vanished within 6 weeks of mobility + deadlift coaching with Coach Simran.",
  },
  {
    member: "Karanbir Sandhu",
    result: "110 kg → 92 kg Athletic Cut",
    program: "Annual Titan Black Pass",
    quote:
      "Zero guesswork—got my exact protein target and lab-verified whey right at the front desk.",
  },
];

export default async function HomePage() {
  const [items, coaches, settings] = await Promise.all([
    getGymItems(),
    getCoaches(),
    getGymSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-obsidian text-crisp">
      {/* Navbar (No Admin Link on Main Website) */}
      <header className="fixed top-0 inset-x-0 z-40 bg-obsidian/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-gold text-obsidian flex items-center justify-center shadow-lg shadow-gold/25">
              <Dumbbell className="w-5 h-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">
              TITAN <span className="text-gold">CLUB</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs uppercase tracking-widest font-semibold text-ash">
            <a href="#calculator" className="hover:text-gold transition-colors">
              BMI Tool
            </a>
            <a href="#plans" className="hover:text-gold transition-colors">
              Plans &amp; Bar
            </a>
            <a href="#results" className="hover:text-gold transition-colors">
              Results
            </a>
            <a href="#coaches" className="hover:text-gold transition-colors">
              Coaches
            </a>
          </nav>

          <a
            href="#free-trial"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gold hover:bg-goldHover text-obsidian transition-colors"
          >
            Book Free Trial
          </a>
        </div>
      </header>

      {/* Sticky Fading Hero */}
      <HeroParallaxClient settings={settings} />

      <main className="flex-1 relative z-20 bg-obsidian pt-6">
        {/* Interactive BMI & Macro Lead Magnet */}
        <FitnessCalculatorClient />

        {/* Dynamic Plans + Supplements Cart */}
        <GymProCatalogClient initialItems={items} />

        {/* Facility & Weekly Batch Schedule */}
        <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto border-t border-white/10">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] font-semibold text-gold">
                Facility &amp; Group Batches
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold mt-2">
                Inside Titan &amp; Daily Timings
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-ash">
              Air-conditioned 10,000 sq. ft. floor • Steam &amp; Recovery Lounge
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {[
              {
                src: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=800&q=80",
                label: "Olympic Strength Zone",
              },
              {
                src: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=800&q=80",
                label: "Cardio & Turf Track",
              },
              {
                src: "https://images.unsplash.com/photo-1549060279-7e168fcee0c2?auto=format&fit=crop&w=800&q=80",
                label: "HIIT & CrossFit Floor",
              },
              {
                src: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=800&q=80",
                label: "In-Club Protein Bar",
              },
            ].map((photo) => (
              <div
                key={photo.label}
                className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-carbon border border-white/10"
              >
                <img
                  src={photo.src}
                  alt={photo.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/90 to-transparent p-3.5">
                  <p className="text-xs font-semibold text-crisp">{photo.label}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                time: "6:00 AM – 7:00 AM",
                title: "Morning Strength & Mobility",
                coach: "Coach Vikramjeet",
              },
              {
                time: "7:30 AM – 8:30 AM",
                title: "Fat-Burn HIIT & Core",
                coach: "Coach Simran",
              },
              {
                time: "6:00 PM – 7:00 PM",
                title: "Athletic Hypertrophy",
                coach: "Coach Arjun",
              },
              {
                time: "7:30 PM – 8:30 PM",
                title: "Powerlifting & Conditioning",
                coach: "Coach Vikramjeet",
              },
            ].map((batch) => (
              <div
                key={batch.title}
                className="p-5 rounded-2xl bg-carbon border border-white/10"
              >
                <p className="text-xs font-bold text-gold">{batch.time}</p>
                <p className="font-bold text-sm text-crisp mt-1">{batch.title}</p>
                <p className="text-xs text-ash mt-1">{batch.coach}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Transformations */}
        <section
          id="results"
          className="py-16 px-4 sm:px-6 max-w-6xl mx-auto border-t border-white/10"
        >
          <div className="mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] font-semibold text-gold">
              <TrendingUp className="w-3.5 h-3.5" /> Proven Outcomes
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold mt-2">
              Real Member Transformations
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TRANSFORMATIONS.map((t) => (
              <div
                key={t.member}
                className="p-6 rounded-3xl bg-carbon border border-white/10 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-gold/15 text-gold text-xs font-bold mb-3">
                    {t.result}
                  </span>
                  <p className="text-sm text-crisp/90 leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-white/10">
                  <p className="font-bold text-sm text-crisp">{t.member}</p>
                  <p className="text-xs text-ash">{t.program}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Coaches Section */}
        <section
          id="coaches"
          className="py-16 px-4 sm:px-6 max-w-6xl mx-auto border-t border-white/10"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] font-semibold text-gold">
                Certified Team
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold mt-2">
                Meet Our Coaches
              </h2>
              <p className="text-sm text-ash mt-2 max-w-xl">
                Every new member gets paired with a coach during their free
                trial to build a safe, effective plan.
              </p>
            </div>
            <a
              href="#free-trial"
              className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-carbon border border-white/15 hover:border-gold text-xs font-bold text-crisp transition-colors"
            >
              Train with a Coach <ArrowUpRight className="w-4 h-4 text-gold" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {coaches.map((coach) => (
              <article
                key={coach.id}
                className="rounded-3xl bg-carbon border border-white/10 overflow-hidden hover:border-gold/50 transition-all flex flex-col"
              >
                <div className="h-64 bg-graphite overflow-hidden relative">
                  <img
                    src={coach.image_url}
                    alt={coach.name}
                    className="w-full h-full object-cover object-top"
                  />
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-obsidian/85 backdrop-blur-sm text-[11px] font-semibold text-crisp border border-white/10">
                    <Award className="w-3.5 h-3.5 text-gold" />
                    {coach.experience}
                  </span>
                </div>
                <div className="p-6 flex-1">
                  <h3 className="text-xl font-bold text-crisp">{coach.name}</h3>
                  <p className="text-xs font-semibold text-gold mt-1">
                    {coach.role}
                  </p>
                  <p className="text-sm text-ash mt-3 leading-relaxed">
                    {coach.bio}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Our Story + Book Free Trial CTA */}
        <section
          id="story"
          className="border-y border-white/10 bg-carbon/70 py-16 md:py-20 px-4 sm:px-6"
        >
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <span className="text-xs uppercase tracking-[0.25em] font-semibold text-gold">
                Our Story
              </span>
              <h2 className="text-3xl md:text-4xl font-bold mt-2">
                No Crowds. No Guesswork. Just Results.
              </h2>
              <p className="text-sm sm:text-base text-ash mt-3 leading-relaxed">
                Titan Athletic Club was built for people tired of overcrowded
                floors and pushy sales. We combine science-backed coaching,
                InBody progress tracking, and honest pricing.
              </p>
            </div>

            <a
              href="#free-trial"
              className="shrink-0 inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gold hover:bg-goldHover text-obsidian font-bold text-sm shadow-lg shadow-gold/20 transition-colors"
            >
              Book Free Trial <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* Visit & Free Trial */}
        <section id="visit" className="py-16 px-4 sm:px-6 max-w-6xl mx-auto">
          <div className="rounded-3xl bg-carbon border border-white/10 p-8 md:p-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4">
              <MapPin className="w-6 h-6 text-gold shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-crisp">Club Location</h3>
                <p className="text-sm text-ash mt-1">
                  SCO 44, Sector 70 / Urban Estate, Punjab
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Clock className="w-6 h-6 text-gold shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-crisp">Hours</h3>
                <p className="text-sm text-ash mt-1">
                  Monday – Sunday • 5:00 AM – 11:00 PM
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Phone className="w-6 h-6 text-gold shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-crisp">Direct Desk</h3>
                <p className="text-sm text-ash mt-1">
                  +91 98765 43210 • hello@titanclub.in
                </p>
              </div>
            </div>
          </div>

          <BookTrialClient />
        </section>
      </main>

      <footer className="border-t border-white/10 py-8 px-4 text-center text-xs text-ash">
        © {new Date().getFullYear()} Titan Athletic Club • Transformation,
        Coaching &amp; Supplements
      </footer>
    </div>
  );
}
