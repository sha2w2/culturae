import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from "react";
import { ATLAS_REGIONS } from "../data/atlasData";
import { getRegionStatuses } from "../utils/userData";
import { getStorageItem } from "../utils/localStorage";

// ─── Types ───────────────────────────────────────────

export interface FusionTrail {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  id: string;
}

export interface LiveLedgerEntry {
  id: string;
  text: string;
  icon: "quill" | "fork" | "note" | "map" | "star";
  timestamp: number;
}

interface LivingEcosystemState {
  // Camera
  cameraX: number;
  cameraY: number;
  cameraZoom: number;
  mapOpacity: number;
  fusionTrails: FusionTrail[];
  // Shatter mode — full-screen map takeover
  shatterActive: boolean;
  shatterTrails: FusionTrail[];
  shatterRegionIds: string[];
  // Ledger
  ledgerOpen: boolean;
  ledgerPeek: boolean; // slides out briefly without fully opening
  ledgerPulse: number;
  liveEntries: LiveLedgerEntry[];
  // Enlightenment
  enlightenmentActive: boolean;
  // Discovered regions for map glow
  discoveredRegions: Set<string>;
  // South Pulse for ArtifactOverlay
  southPulse: boolean;
  triggerSouthPulse: () => void;
}

interface LivingEcosystemActions {
  panTo: (x: number, y: number) => void;
  panToRegion: (regionId: string) => void;
  panToRegions: (regionIds: string[]) => void;
  setMapOpacity: (opacity: number) => void;
  setCameraZoom: (zoom: number) => void;
  triggerEnlightenment: (atlasRegionIds: string[], onComplete?: () => void) => void;
  triggerShatter: (atlasRegionIds: string[], onComplete?: () => void) => void;
  setLedgerOpen: (open: boolean) => void;
  pulseLedger: () => void;
  peekLedger: () => void;
  addLiveEntry: (entry: Omit<LiveLedgerEntry, "id" | "timestamp">) => void;
  resetCamera: () => void;
  refreshDiscoveredRegions: () => void;
}

type LivingEcosystemContextType = LivingEcosystemState & LivingEcosystemActions;

const LivingEcosystemContext = createContext<LivingEcosystemContextType | null>(null);

export function useLivingEcosystem() {
  const ctx = useContext(LivingEcosystemContext);
  if (!ctx) throw new Error("useLivingEcosystem must be used within LivingEcosystemProvider");
  return ctx;
}

// ─── Provider ────────────────────────────────────────

const DEFAULT_X = 50;
const DEFAULT_Y = 45;
const DEFAULT_OPACITY = 0.15;
const DEFAULT_ZOOM = 1.3;

export function LivingEcosystemProvider({ children }: { children: ReactNode }) {
  const [cameraX, setCameraX] = useState(DEFAULT_X);
  const [cameraY, setCameraY] = useState(DEFAULT_Y);
  const [cameraZoom, setCameraZoomState] = useState(DEFAULT_ZOOM);
  const [mapOpacity, setMapOpacityState] = useState(DEFAULT_OPACITY);
  const [fusionTrails, setFusionTrails] = useState<FusionTrail[]>([]);
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [ledgerPeek, setLedgerPeek] = useState(false);
  const [ledgerPulse, setLedgerPulse] = useState(0);
  const [liveEntries, setLiveEntries] = useState<LiveLedgerEntry[]>([]);
  const [enlightenmentActive, setEnlightenmentActive] = useState(false);
  const [shatterActive, setShatterActive] = useState(false);
  const [shatterTrails, setShatterTrails] = useState<FusionTrail[]>([]);
  const [shatterRegionIds, setShatterRegionIds] = useState<string[]>([]);
  const [discoveredRegions, setDiscoveredRegions] = useState<Set<string>>(new Set());
  const [southPulse, setSouthPulse] = useState(false);
  const enlightenmentTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const peekTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerSouthPulse = useCallback(() => {
    setSouthPulse(true);
    setTimeout(() => setSouthPulse(false), 100);
  }, []);

  const panTo = useCallback((x: number, y: number) => {
    setCameraX(x);
    setCameraY(y);
  }, []);

  const panToRegion = useCallback((regionId: string) => {
    const region = ATLAS_REGIONS[regionId];
    if (region) {
      setCameraX(region.mapX);
      setCameraY(region.mapY);
    }
  }, []);

  const panToRegions = useCallback((regionIds: string[]) => {
    const valid = regionIds.map((id) => ATLAS_REGIONS[id]).filter(Boolean);
    if (valid.length === 0) return;
    const avgX = valid.reduce((s, r) => s + r.mapX, 0) / valid.length;
    const avgY = valid.reduce((s, r) => s + r.mapY, 0) / valid.length;
    setCameraX(avgX);
    setCameraY(avgY);
  }, []);

  const setMapOpacity = useCallback((opacity: number) => {
    setMapOpacityState(opacity);
  }, []);

  const setCameraZoom = useCallback((zoom: number) => {
    setCameraZoomState(zoom);
  }, []);

  const resetCamera = useCallback(() => {
    setCameraX(DEFAULT_X);
    setCameraY(DEFAULT_Y);
    setCameraZoomState(DEFAULT_ZOOM);
    setMapOpacityState(DEFAULT_OPACITY);
    setFusionTrails([]);
  }, []);

  const pulseLedger = useCallback(() => {
    setLedgerPulse((p) => p + 1);
    setLedgerOpen(true);
  }, []);

  // Brief peek — slides ledger out for 2.5s then back
  const peekLedger = useCallback(() => {
    if (peekTimer.current) clearTimeout(peekTimer.current);
    setLedgerPeek(true);
    peekTimer.current = setTimeout(() => {
      setLedgerPeek(false);
    }, 2500);
  }, []);

  const addLiveEntry = useCallback((entry: Omit<LiveLedgerEntry, "id" | "timestamp">) => {
    const newEntry: LiveLedgerEntry = {
      ...entry,
      id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    };
    setLiveEntries((prev) => [newEntry, ...prev].slice(0, 8));
    // Auto-peek
    if (peekTimer.current) clearTimeout(peekTimer.current);
    setLedgerPeek(true);
    peekTimer.current = setTimeout(() => {
      setLedgerPeek(false);
    }, 2500);
  }, []);

  const refreshDiscoveredRegions = useCallback(() => {
    const journal = getStorageItem<string[]>("culturae_journal", []);
    const statuses = getRegionStatuses(journal);
    const discovered = new Set<string>();
    for (const [regionId, info] of Object.entries(statuses)) {
      if (info.conditionCount > 0) discovered.add(regionId);
    }
    setDiscoveredRegions(discovered);
  }, []);

  // ─── Shatter: full-screen "UI shatters into the map" ───
  const triggerShatter = useCallback(
    (atlasRegionIds: string[], onComplete?: () => void) => {
      if (enlightenmentTimer.current) clearTimeout(enlightenmentTimer.current);

      const regions = atlasRegionIds.map((id) => ATLAS_REGIONS[id]).filter(Boolean);
      if (regions.length === 0) {
        onComplete?.();
        return;
      }

      // Build trails between all pairs
      const trails: FusionTrail[] = [];
      for (let i = 0; i < regions.length; i++) {
        for (let j = i + 1; j < regions.length; j++) {
          trails.push({
            fromX: regions[i].mapX,
            fromY: regions[i].mapY,
            toX: regions[j].mapX,
            toY: regions[j].mapY,
            id: `${regions[i].id}-${regions[j].id}`,
          });
        }
      }

      // Pan to midpoint
      const avgX = regions.reduce((s, r) => s + r.mapX, 0) / regions.length;
      const avgY = regions.reduce((s, r) => s + r.mapY, 0) / regions.length;

      // Phase 1: Shatter — map takes over entire screen
      setShatterActive(true);
      setShatterTrails(trails);
      setShatterRegionIds(atlasRegionIds);
      setMapOpacityState(0.85);
      setCameraZoomState(1.6);
      setCameraX(avgX);
      setCameraY(avgY);

      // Phase 2: Hold for 4 seconds while trails draw
      enlightenmentTimer.current = setTimeout(() => {
        // Phase 3: Fade back
        setMapOpacityState(DEFAULT_OPACITY);
        setCameraZoomState(DEFAULT_ZOOM);
        setShatterActive(false);
        setShatterTrails([]);
        setShatterRegionIds([]);

        enlightenmentTimer.current = setTimeout(() => {
          setCameraX(DEFAULT_X);
          setCameraY(DEFAULT_Y);
          onComplete?.();
        }, 600);
      }, 4000);
    },
    []
  );

  const triggerEnlightenment = useCallback(
    (atlasRegionIds: string[], onComplete?: () => void) => {
      // Delegate to shatter for the full experience
      triggerShatter(atlasRegionIds, onComplete);
    },
    [triggerShatter]
  );

  const value: LivingEcosystemContextType = {
    cameraX,
    cameraY,
    cameraZoom,
    mapOpacity,
    fusionTrails,
    ledgerOpen,
    ledgerPeek,
    ledgerPulse,
    liveEntries,
    enlightenmentActive,
    shatterActive,
    shatterTrails,
    shatterRegionIds,
    discoveredRegions,
    southPulse,
    triggerSouthPulse,
    panTo,
    panToRegion,
    panToRegions,
    setMapOpacity,
    setCameraZoom,
    triggerEnlightenment,
    triggerShatter,
    setLedgerOpen,
    pulseLedger,
    peekLedger,
    addLiveEntry,
    resetCamera,
    refreshDiscoveredRegions,
  };

  return (
    <LivingEcosystemContext.Provider value={value}>
      {children}
    </LivingEcosystemContext.Provider>
  );
}