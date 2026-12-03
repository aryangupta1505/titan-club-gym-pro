"use client";

import { useMemo, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  X,
  MessageCircle,
  Zap,
  Trash2,
  ArrowRight,
} from "lucide-react";
import type { GymProItem } from "@backend/gymProService";

interface GymProCatalogClientProps {
  initialItems: GymProItem[];
}

interface CartEntry {
  item: GymProItem;
  qty: number;
}

export default function GymProCatalogClient({
  initialItems,
}: GymProCatalogClientProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<string, CartEntry>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [memberName, setMemberName] = useState("");
  const [pickupMode, setPickupMode] = useState("Pick Up at Front Desk");

  const bannerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ["start start", "end start"],
  });

  const bannerOpacity = useTransform(scrollYProgress, [0, 0.7, 1], [0.8, 0.25, 0]);
  const bannerScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const bannerTextY = useTransform(scrollYProgress, [0, 0.75], [0, -40]);
  const bannerTextOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(initialItems.map((i) => i.category)));
    return ["All", ...unique];
  }, [initialItems]);

  const filtered = useMemo(() => {
    return initialItems.filter((item) => {
      const catOk =
        selectedCategory === "All" || item.category === selectedCategory;
      const searchOk =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase()) ||
        item.badge.toLowerCase().includes(search.toLowerCase());
      return catOk && searchOk;
    });
  }, [initialItems, selectedCategory, search]);

  const cartEntries = Object.values(cart);
  const totalItems = cartEntries.reduce((s, e) => s + e.qty, 0);
  const totalPrice = cartEntries.reduce((s, e) => s + e.item.price * e.qty, 0);

  function addToCart(item: GymProItem) {
    setCart((prev) => {
      const existing = prev[item.id];
      return {
        ...prev,
        [item.id]: { item, qty: existing ? existing.qty + 1 : 1 },
      };
    });
  }

  function decrementCart(id: string) {
    setCart((prev) => {
      const existing = prev[id];
      if (!existing) return prev;
      if (existing.qty <= 1) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: { ...existing, qty: existing.qty - 1 } };
    });
  }

  function removeFromCart(id: string) {
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }

  const whatsappCartText = useMemo(() => {
    const lines = cartEntries.map(
      (e) =>
        `• ${e.item.name} (${e.item.duration}) × ${e.qty} = ₹${
          e.item.price * e.qty
        }`
    );
    return encodeURIComponent(
      `Hi Titan Athletic Club! Supplements / Gear Order:\n${lines.join(
        "\n"
      )}\n\nTotal: ₹${totalPrice}\nName: ${
        memberName || "Member"
      }\nPickup: ${pickupMode}`
    );
  }, [cartEntries, totalPrice, memberName, pickupMode]);

  return (
    <>
      <section id="plans" className="relative bg-obsidian">
        <div ref={bannerRef} className="relative h-[68vh] bg-obsidian">
          <div className="sticky top-16 h-[55vh] w-full overflow-hidden flex items-center">
            <motion.div
              style={{ opacity: bannerOpacity, scale: bannerScale }}
              className="absolute inset-0 z-0"
            >
              <img
                src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1800&q=85"
                alt="Titan Athletic Club memberships and coaching"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-obsidian/80 via-obsidian/55 to-obsidian" />
            </motion.div>

            <motion.div
              style={{ y: bannerTextY, opacity: bannerTextOpacity }}
              className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 w-full"
            >
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] font-semibold text-gold">
                <Zap className="w-3.5 h-3.5" /> Memberships &amp; Authentic Bar
              </span>
              <h2 className="text-4xl md:text-5xl font-extrabold text-crisp mt-2">
                Plans, Coaching &amp; Nutrition
              </h2>
              <p className="text-sm sm:text-base text-crisp/80 mt-3 max-w-xl">
                Enquire directly on memberships and personal coaching, or add
                lab-tested proteins &amp; supplements to your pickup cart.
              </p>
            </motion.div>
          </div>
        </div>

        <div className="relative z-20 bg-obsidian pt-4 pb-20 px-4 sm:px-6 max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div className="flex flex-wrap gap-2.5">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                      active
                        ? "bg-gold text-obsidian font-bold shadow-lg shadow-gold/20"
                        : "bg-carbon text-ash hover:text-crisp border border-white/10"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-ash absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search plans, coaching, whey..."
                className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-carbon border border-white/10 text-sm text-crisp placeholder:text-ash/60 focus:outline-none focus:border-gold"
              />
            </div>
          </div>

          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((item, idx) => {
                const isCartItem = item.category === "Supplements & Gear";
                const qtyInCart = cart[item.id]?.qty || 0;

                return (
                  <motion.article
                    layout
                    key={item.id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.4, delay: idx * 0.04 }}
                    whileHover={{ y: -5 }}
                    className={`group rounded-3xl bg-carbon border border-white/10 hover:border-gold/60 transition-colors overflow-hidden flex flex-col shadow-lg ${
                      !item.is_available ? "opacity-60" : ""
                    }`}
                  >
                    <div className="relative h-52 bg-graphite overflow-hidden">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 flex gap-2">
                        <span className="px-3 py-1 rounded-lg text-[11px] font-semibold bg-obsidian/85 text-crisp border border-white/10">
                          {item.duration}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-gold text-obsidian">
                          {item.badge}
                        </span>
                      </div>

                      {!item.is_available && (
                        <div className="absolute inset-0 bg-obsidian/75 flex items-center justify-center">
                          <span className="px-4 py-1.5 rounded-full bg-crisp text-obsidian text-xs font-bold uppercase tracking-wider">
                            Slots Full
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-lg font-bold text-crisp leading-snug">
                            {item.name}
                          </h3>
                          <span className="text-lg font-bold text-gold shrink-0">
                            ₹{item.price}
                          </span>
                        </div>
                        <p className="text-xs text-ash mt-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                        <span
                          className={`text-xs font-semibold ${
                            item.is_available
                              ? "text-emerald-400"
                              : "text-red-400"
                          }`}
                        >
                          {item.is_available ? "● Open Now" : "● Paused"}
                        </span>

                        {item.is_available &&
                          (isCartItem ? (
                            qtyInCart === 0 ? (
                              <button
                                type="button"
                                onClick={() => addToCart(item)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-graphite hover:bg-gold text-crisp hover:text-obsidian text-xs font-bold border border-white/10 hover:border-gold transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5" /> Add to Cart
                              </button>
                            ) : (
                              <div className="inline-flex items-center gap-2 bg-gold text-obsidian rounded-xl px-2 py-1">
                                <button
                                  type="button"
                                  onClick={() => decrementCart(item.id)}
                                  className="p-1 hover:bg-black/15 rounded-lg"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="text-xs font-bold min-w-[16px] text-center">
                                  {qtyInCart}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => addToCart(item)}
                                  className="p-1 hover:bg-black/15 rounded-lg"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )
                          ) : (
                            <a
                              href={`https://wa.me/919876543210?text=${encodeURIComponent(
                                `Hi Titan Athletic Club! I want to join / enquire about ${item.name} (${item.duration} - ₹${item.price}).`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-graphite hover:bg-gold text-crisp hover:text-obsidian text-xs font-bold border border-white/10 hover:border-gold transition-colors"
                            >
                              Join / Enquire <ArrowRight className="w-3.5 h-3.5" />
                            </a>
                          ))}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Floating Cart Button */}
      <AnimatePresence>
        {totalItems > 0 && (
          <motion.button
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.9 }}
            type="button"
            onClick={() => setCartOpen(true)}
            className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-gold hover:bg-goldHover text-obsidian font-bold text-sm shadow-2xl shadow-gold/25 transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>
              {totalItems} {totalItems === 1 ? "Item" : "Items"} • ₹{totalPrice}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <AnimatePresence>
        {cartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
            onClick={() => setCartOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-carbon border-l border-white/10 h-full flex flex-col p-6"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-gold" />
                  <h3 className="text-lg font-bold text-crisp">
                    Supplements &amp; Gear Cart
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="p-2 rounded-xl hover:bg-white/10 text-ash"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {cartEntries.map(({ item, qty }) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-obsidian border border-white/10"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-crisp truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-gold font-semibold mt-0.5">
                        ₹{item.price} × {qty} = ₹{item.price * qty}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => decrementCart(item.id)}
                        className="p-1.5 rounded-lg bg-carbon hover:bg-white/10"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold w-4 text-center">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        className="p-1.5 rounded-lg bg-carbon hover:bg-white/10"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="p-1.5 rounded-lg text-red-400 hover:bg-red-950/60"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    placeholder="Your Name"
                    className="px-3 py-2 rounded-xl bg-obsidian border border-white/15 text-xs text-crisp focus:outline-none focus:border-gold"
                  />
                  <select
                    value={pickupMode}
                    onChange={(e) => setPickupMode(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-obsidian border border-white/15 text-xs text-crisp focus:outline-none focus:border-gold"
                  >
                    <option>Pick Up at Front Desk</option>
                    <option>Same-Day Delivery</option>
                  </select>
                </div>

                <div className="flex items-center justify-between text-base font-bold pt-1">
                  <span>Total</span>
                  <span className="text-gold">₹{totalPrice}</span>
                </div>

                <a
                  href={`https://wa.me/919876543210?text=${whatsappCartText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gold hover:bg-goldHover text-obsidian font-bold text-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> Order on WhatsApp
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
