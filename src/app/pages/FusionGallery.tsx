import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Home, Flame, BarChart3, Clock, Utensils } from "lucide-react";
import { getUserFusions, updateUserFusion, type UserFusion } from "../utils/userData";
import { SEED_COMMUNITY_FUSIONS, type CommunityFusion } from "../data/fusionData";
import { playClick, playTick } from "../utils/sounds";
import { projectId, publicAnonKey } from "/utils/supabase/info";

type SortMode = "revolutionary" | "newest" | "forgeCount";

const CULINARY_RATINGS = [
  { key: "ewww" as const, label: "Ewww", emoji: "😬" },
  { key: "risky" as const, label: "Risky", emoji: "😐" },
  { key: "intriguing" as const, label: "Intriguing", emoji: "🤔" },
  { key: "inspired" as const, label: "Inspired", emoji: "😍" },
  { key: "revolutionary" as const, label: "Revolutionary", emoji: "🤯" },
];

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-2a7894ba`;

export function FusionGallery() {
  const navigate = useNavigate();
  const [isExiting, setIsExiting] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());
  const [userRatings, setUserRatings] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem("culturae_user_ratings") || "{}"); } catch { return {}; }
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const [liveRatings, setLiveRatings] = useState<Record<string, { ratings: Record<string, number>; total: number }>>({});
  const [liveLoaded, setLiveLoaded] = useState(false);

  // Fetch community ratings from Supabase KV on mount
  useEffect(() => {
    const fetchRatings = async () => {
      try {
        const res = await fetch(`${API_BASE}/ratings`, {
          headers: { Authorization: `Bearer ${publicAnonKey}` },
        });
        if (!res.ok) {
          console.error(`Failed to fetch community ratings: ${res.status} ${res.statusText}`);
          return;
        }
        const data = await res.json();
        if (data.ratings && typeof data.ratings === "object") {
          setLiveRatings(data.ratings);
          setLiveLoaded(true);
        }
      } catch (err) {
        console.error("Error fetching community ratings from Supabase:", err);
      }
    };
    fetchRatings();
  }, [refreshKey]);

  // Only culinary fusions from seed data
  const seedCulinary = useMemo(() =>
    SEED_COMMUNITY_FUSIONS.filter((f) => f.type === "culinary"),
    []
  );

  // User fusions
  const userFusions = useMemo(() => getUserFusions(), [refreshKey]);

  // Merged list — overlay live Supabase ratings when available
  const allFusions = useMemo(() => {
    const merged = [
      ...userFusions.map((f) => {
        const live = liveRatings[f.id];
        return {
          ...f,
          isUser: true,
          ratings: live ? { ...f.ratings, ...live.ratings } : f.ratings,
          forgeCount: live ? live.total : f.forgeCount,
        };
      }),
      ...seedCulinary.map((f) => {
        const live = liveRatings[f.id];
        return {
          ...f,
          isUser: false,
          path: undefined as "sweet" | "savory" | undefined,
          regions: [] as string[],
          atlasRegionIds: [] as string[],
          ratings: live ? { ...f.ratings, ...live.ratings } : f.ratings,
          forgeCount: live ? live.total : f.forgeCount,
        };
      }),
    ];

    return merged.sort((a, b) => {
      if (sortMode === "revolutionary") return (b.ratings.revolutionary || 0) - (a.ratings.revolutionary || 0);
      if (sortMode === "forgeCount") return (b.forgeCount || 0) - (a.forgeCount || 0);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [userFusions, seedCulinary, sortMode, liveRatings]);

  const pendingPathRef = useRef<string | null>(null);

  const handleNavigate = (path: string) => {
    pendingPathRef.current = path;
    setIsExiting(true);
  };

  const handleExitComplete = () => {
    if (pendingPathRef.current) {
      navigate(pendingPathRef.current);
      pendingPathRef.current = null;
    }
  };

  const toggleFlip = (id: string) => {
    playClick();
    const nf = new Set(flippedCards);
    if (nf.has(id)) nf.delete(id); else nf.add(id);
    setFlippedCards(nf);
  };

  const handleRate = (fusionId: string, ratingKey: string) => {
    playTick();
    const prev = userRatings[fusionId];

    // Update user's rating record
    const newRatings = { ...userRatings, [fusionId]: ratingKey };
    setUserRatings(newRatings);
    try { localStorage.setItem("culturae_user_ratings", JSON.stringify(newRatings)); } catch {}

    // Update the fusion's rating counts locally
    if (fusionId.startsWith("user-")) {
      updateUserFusion(fusionId, (f) => {
        const updated = { ...f, ratings: { ...f.ratings } };
        if (prev && prev in updated.ratings) {
          (updated.ratings as any)[prev] = Math.max(0, (updated.ratings as any)[prev] - 1);
        }
        if (ratingKey in updated.ratings) {
          (updated.ratings as any)[ratingKey] = ((updated.ratings as any)[ratingKey] || 0) + 1;
        }
        updated.forgeCount = Object.values(updated.ratings).reduce((s, v) => s + v, 0);
        return updated;
      });
      setRefreshKey((k) => k + 1);
    }

    // POST to Supabase KV for community tracking (fire-and-forget)
    fetch(`${API_BASE}/ratings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${publicAnonKey}`,
      },
      body: JSON.stringify({ fusionId, ratingTier: ratingKey, previousTier: prev || null }),
    })
      .then((res) => {
        if (!res.ok) console.error(`Failed to submit rating to Supabase: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (data?.ratings) {
          setLiveRatings((prev) => ({
            ...prev,
            [fusionId]: { ratings: data.ratings, total: data.total },
          }));
        }
      })
      .catch((err) => console.error("Error submitting rating to Supabase:", err));
  };

  const getTopRating = (fusion: { ratings: Record<string, number>; forgeCount: number }) => {
    const ratings = [
      { key: "revolutionary", value: fusion.ratings.revolutionary || 0, emoji: "🤯", label: "Revolutionary" },
      { key: "inspired", value: fusion.ratings.inspired || 0, emoji: "😍", label: "Inspired" },
      { key: "intriguing", value: fusion.ratings.intriguing || 0, emoji: "🤔", label: "Intriguing" },
      { key: "risky", value: fusion.ratings.risky || 0, emoji: "😐", label: "Risky" },
      { key: "ewww", value: fusion.ratings.ewww || 0, emoji: "😬", label: "Ewww" },
    ];
    return ratings.reduce((max, curr) => curr.value > max.value ? curr : max);
  };

  return (
    <div className="min-h-screen h-screen w-full flex flex-col items-center justify-center relative overflow-hidden" style={{ background: "transparent" }}>
      <motion.div initial={{ opacity: 1 }} animate={{ opacity: isExiting ? 1 : 0 }} transition={{ duration: 1.2, ease: "easeInOut" }} onAnimationComplete={handleExitComplete} className="fixed inset-0 pointer-events-none" style={{ background: "var(--culturae-cover)", zIndex: 200 }} />

      <div className="absolute top-6 left-6 z-50 flex gap-3">
        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={() => { playClick(); handleNavigate("/"); }}
          className="w-10 h-10 rounded-full bg-c-parchment-dark border-2 border-c-sepia/30 flex items-center justify-center shadow-lg hover:bg-c-parchment-mid transition-colors">
          <Home size={18} className="text-c-sepia" />
        </motion.button>
      </div>

      <div className="relative z-10 w-full max-w-7xl px-6 h-full overflow-y-auto py-12">
        <motion.div initial={{ y: -30, opacity: 0 }} animate={{ y: isExiting ? -50 : 0, opacity: isExiting ? 0 : 1 }} transition={{ duration: 0.8 }} className="text-center mb-8">
          <h1 className="text-5xl mb-2" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.12em", fontWeight: 700 }}>
            Hall of Scrolls
          </h1>
          <p className="italic text-lg" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)" }}>
            &ldquo;Collectio sapientiae&rdquo;<br />
            <span className="text-sm opacity-75">Collection of wisdom</span>
          </p>
        </motion.div>

        {/* Sort Controls */}
        <div className="flex justify-center gap-4 mb-8 flex-wrap">
          {([
            { key: "revolutionary" as SortMode, label: "Most Revolutionary", icon: <Flame size={16} /> },
            { key: "forgeCount" as SortMode, label: "Most Rated", icon: <BarChart3 size={16} /> },
            { key: "newest" as SortMode, label: "Newest Scrolls", icon: <Clock size={16} /> },
          ]).map(({ key, label, icon }) => (
            <motion.button key={key} whileHover={{ scale: 1.05, rotate: -2 }} whileTap={{ scale: 0.95 }}
              onClick={() => { playClick(); setSortMode(key); }}
              className={`px-6 py-3 rounded-lg font-serif text-sm transition-all shadow-md border-2 flex items-center gap-2 ${sortMode === key ? "bg-c-gold text-c-parchment border-c-gold-dark" : "bg-c-parchment-dark text-c-sepia border-c-sepia/20 hover:bg-c-parchment-mid"}`}
              style={{ boxShadow: sortMode === key ? "0 0 20px rgba(139, 105, 20, 0.4)" : undefined }}>
              {icon}{label}
            </motion.button>
          ))}
        </div>

        {/* Fusion Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
          {allFusions.map((fusion, index) => {
            const isFlipped = flippedCards.has(fusion.id);
            const topRating = getTopRating(fusion);
            const isUser = fusion.isUser;
            const myRating = userRatings[fusion.id];

            return (
              <motion.div key={fusion.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.04, 0.5) }}
                whileHover={{ y: -8, boxShadow: "0 12px 24px rgba(0,0,0,0.2)", transition: { duration: 0.2 } }}
                className="cursor-pointer relative" style={{ perspective: "1000px", minHeight: "340px" }}>

                <motion.div animate={{ rotateY: isFlipped ? 180 : 0 }} transition={{ duration: 0.6, type: "spring" }}
                  style={{ transformStyle: "preserve-3d", width: "100%", height: "100%", position: "relative" }}>

                  {/* Front */}
                  <div className="absolute inset-0 bg-c-parchment border-2 border-c-sepia/30 rounded-lg p-5 shadow-lg"
                    onClick={() => toggleFlip(fusion.id)}
                    style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", borderTop: isUser ? "8px solid var(--culturae-atlas-blue)" : "8px solid var(--culturae-gold)", borderBottom: isUser ? "8px solid var(--culturae-atlas-blue)" : "8px solid var(--culturae-gold)" }}>

                    <div className="flex items-center justify-between mb-3">
                      <Utensils size={22} className="text-c-gold" />
                      <div className="flex items-center gap-2">
                        {isUser && (
                          <span className="text-[10px] px-2 py-0.5 bg-c-atlas-blue/15 rounded border border-c-atlas-blue/30" style={{ fontFamily: "Arial, sans-serif", color: "var(--culturae-atlas-blue)" }}>Your Plate</span>
                        )}
                      </div>
                    </div>

                    <h3 className="text-xl mb-3 text-center" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.05em" }}>
                      {fusion.name}
                    </h3>

                    <p className="text-xs italic text-center mb-4 line-clamp-2" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)" }}>
                      {fusion.elements.slice(0, 3).join(" + ")}
                    </p>

                    <div className="flex justify-center items-center gap-2 mb-3 py-2 bg-c-gold-light/20 rounded">
                      <span className="text-3xl">{topRating.emoji}</span>
                      <div className="text-center">
                        <div className="text-xs font-serif text-c-sepia/60">Top Rating</div>
                        <div className="text-sm font-serif text-c-sepia">{topRating.label}</div>
                        <div className="text-lg font-bold text-c-gold">{topRating.value}</div>
                      </div>
                    </div>

                    {/* Inline rating bar */}
                    <div className="flex justify-center gap-1.5 mb-2">
                      {CULINARY_RATINGS.map(({ key, emoji }) => (
                        <motion.button key={key} whileHover={{ scale: 1.3, y: -3 }} whileTap={{ scale: 0.9 }}
                          onClick={(e) => { e.stopPropagation(); handleRate(fusion.id, key); }}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${myRating === key ? "bg-c-gold-light shadow-md" : "bg-transparent hover:bg-c-parchment-dark"}`}
                          title={key}>
                          <span className="text-base">{emoji}</span>
                        </motion.button>
                      ))}
                    </div>

                    <p className="text-center text-xs" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)", opacity: 0.7 }}>
                      {fusion.forgeCount} {fusion.forgeCount === 1 ? "rating" : "ratings"} &middot; tap for details
                    </p>
                  </div>

                  {/* Back */}
                  <div className="absolute inset-0 bg-c-parchment-dark border-2 border-c-gold/40 rounded-lg p-5 shadow-lg overflow-y-auto"
                    onClick={() => toggleFlip(fusion.id)}
                    style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: "rotateY(180deg)", borderTop: isUser ? "8px solid var(--culturae-atlas-blue-dark)" : "8px solid var(--culturae-gold-dark)", borderBottom: isUser ? "8px solid var(--culturae-atlas-blue-dark)" : "8px solid var(--culturae-gold-dark)" }}>

                    <h4 className="text-lg mb-3 text-center" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)" }}>
                      {fusion.name}
                    </h4>

                    <p className="text-sm italic mb-4" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-warm)", lineHeight: 1.6 }}>
                      {fusion.description}
                    </p>

                    <div className="space-y-1">
                      <p className="text-xs font-serif text-c-sepia/60 mb-2 text-center">Rating Breakdown</p>
                      {CULINARY_RATINGS.map(({ key, emoji }) => {
                        const value = (fusion.ratings as any)[key] || 0;
                        return (
                          <div key={key} className="flex items-center justify-between text-xs">
                            <span>{emoji}</span>
                            <div className="flex-1 mx-2 bg-c-sepia/10 rounded-full h-2">
                              <div className="bg-c-gold h-full rounded-full transition-all" style={{ width: `${Math.min((value / Math.max(fusion.forgeCount, 1)) * 100, 100)}%` }} />
                            </div>
                            <span className="font-serif text-c-sepia w-8 text-right">{value}</span>
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-center text-[10px] mt-4 opacity-50" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)" }}>
                      Tap to return
                    </p>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        <div className="flex justify-center pb-8">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => { playClick(); handleNavigate("/fusion"); }}
            className="px-8 py-3 bg-c-parchment-dark border-2 border-c-sepia/30 rounded-lg font-serif text-sm text-c-sepia hover:bg-c-parchment-mid hover:border-c-sepia/50 transition-all shadow-lg">
            &larr; Create Your Own Fusion
          </motion.button>
        </div>
      </div>
    </div>
  );
}