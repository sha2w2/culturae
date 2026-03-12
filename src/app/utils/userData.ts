// User data tracking for atlas enhancements
// Stores quiz results, fusion regions, etc. in localStorage

import { getStorageItem, setStorageItem } from "./localStorage";

// ─── Storage Keys ────────────────────────────────

const FUSIONS_KEY = "culturae_user_fusions";
const QUIZ_RESULTS_KEY = "culturae_quiz_results";

// ─── Plate region → Atlas region ID mapping ──────

const PLATE_REGION_TO_ATLAS: Record<string, string> = {
  "North Africa": "africa-north",
  "Southern Africa": "africa-south",
  "East Africa": "africa-east",
  "West Africa": "africa-west",
  "East Asia": "asia-east",
  "South Asia": "asia-west",
  "Southeast Asia": "asia-south",
  "West / Central Asia": "asia-north",
  "Northern Europe": "europe-north",
  "Southern Europe": "europe-south",
  "Eastern Europe": "europe-east",
  "Western Europe": "europe-west",
  "Melanesia / Micronesia": "oceania-north",
  "Australia": "oceania-west",
  "New Zealand / Polynesia": "oceania-south",
  "New Zealand": "oceania-south",
  "Canada & Arctic": "namerica-north",
  "Canada": "namerica-north",
  "Mexico & Central America": "namerica-south",
  "Mexico": "namerica-south",
  "Eastern North America": "namerica-east",
  "Western North America": "namerica-west",
  "Colombia & Venezuela": "samerica-north",
  "Colombia / Venezuela": "samerica-north",
  "Argentina / Chile / Uruguay": "samerica-south",
  "Argentina / Chile": "samerica-south",
  "Brazil": "samerica-east",
  "Peru & Ecuador": "samerica-west",
  "Peru / Ecuador": "samerica-west",
};

export function plateRegionToAtlasId(plateRegion: string): string | null {
  return PLATE_REGION_TO_ATLAS[plateRegion] || null;
}

// ─── Fusion Data Types ───────────────────────────

export interface UserFusion {
  id: string;
  type: "culinary";
  name: string;
  description: string;
  elements: string[];
  path: "sweet" | "savory";
  regions: string[]; // plate region names used
  atlasRegionIds: string[]; // mapped atlas IDs
  ratings: {
    ewww: number;
    risky: number;
    intriguing: number;
    inspired: number;
    revolutionary: number;
  };
  forgeCount: number;
  createdAt: string;
}

export function getUserFusions(): UserFusion[] {
  return getStorageItem<UserFusion[]>(FUSIONS_KEY, []);
}

export function saveUserFusion(fusion: UserFusion): void {
  const existing = getUserFusions();
  existing.push(fusion);
  setStorageItem(FUSIONS_KEY, existing);
}

export function updateUserFusion(id: string, updater: (f: UserFusion) => UserFusion): void {
  const fusions = getUserFusions();
  const idx = fusions.findIndex((f) => f.id === id);
  if (idx >= 0) {
    fusions[idx] = updater(fusions[idx]);
    setStorageItem(FUSIONS_KEY, fusions);
  }
}

export function getAllFusions(): UserFusion[] {
  return getUserFusions();
}

// ─── Fusion Lines for Atlas ──────────────────────
// Returns pairs of atlas region IDs that are connected by fusions

export interface FusionLine {
  from: string; // atlas region ID
  to: string; // atlas region ID
  fusionId: string;
  fusionName: string;
}

export function getFusionLines(): FusionLine[] {
  const fusions = getUserFusions();
  const lines: FusionLine[] = [];

  for (const fusion of fusions) {
    const ids = (fusion.atlasRegionIds || []).filter(Boolean);
    const unique = [...new Set(ids)];
    // Create lines between all unique pairs
    for (let i = 0; i < unique.length; i++) {
      for (let j = i + 1; j < unique.length; j++) {
        lines.push({
          from: unique[i],
          to: unique[j],
          fusionId: fusion.id,
          fusionName: fusion.name,
        });
      }
    }
  }

  return lines;
}

// ─── Quiz Results ────────────────────────────────

export interface QuizResult {
  type: "food" | "music";
  regionId: string; // atlas region ID
  regionName: string;
  resultTitle: string;
  percentage: number;
  summary: string;
  date: string;
}

export function getQuizResults(): QuizResult[] {
  return getStorageItem<QuizResult[]>(QUIZ_RESULTS_KEY, []);
}

export function saveQuizResult(result: QuizResult): void {
  const existing = getQuizResults();
  existing.push(result);
  setStorageItem(QUIZ_RESULTS_KEY, existing);
}

export function clearQuizResultsByType(type: "food" | "music"): void {
  const existing = getQuizResults();
  const filtered = existing.filter((r) => r.type !== type);
  setStorageItem(QUIZ_RESULTS_KEY, filtered);
}

// ─── Atlas Region Status ─────────────────────────
// Determines region status for the map (normal, saved, quiz-food, quiz-music, multi)

export type RegionStatus = "normal" | "saved" | "food-quiz" | "music-quiz" | "fusion" | "multi";

export interface RegionStatusInfo {
  status: RegionStatus;
  isSaved: boolean;
  foodQuiz: QuizResult | null;
  musicQuiz: QuizResult | null;
  hasFusionLine: boolean;
  conditionCount: number;
}

export function getRegionStatuses(
  journalRegions: string[]
): Record<string, RegionStatusInfo> {
  const quizResults = getQuizResults();
  const fusionLines = getFusionLines();

  const fusionRegions = new Set<string>();
  for (const line of fusionLines) {
    fusionRegions.add(line.from);
    fusionRegions.add(line.to);
  }

  const result: Record<string, RegionStatusInfo> = {};

  // Collect all region IDs we care about
  const allIds = new Set([
    ...journalRegions,
    ...quizResults.map((q) => q.regionId),
    ...fusionRegions,
  ]);

  for (const id of allIds) {
    const isSaved = journalRegions.includes(id);
    const foodQuiz = quizResults.find((q) => q.regionId === id && q.type === "food") || null;
    const musicQuiz = quizResults.find((q) => q.regionId === id && q.type === "music") || null;
    const hasFusionLine = fusionRegions.has(id);

    let conditionCount = 0;
    if (isSaved) conditionCount++;
    if (foodQuiz) conditionCount++;
    if (musicQuiz) conditionCount++;
    if (hasFusionLine) conditionCount++;

    let status: RegionStatus = "normal";
    if (conditionCount > 1) {
      status = "multi";
    } else if (foodQuiz) {
      status = "food-quiz";
    } else if (musicQuiz) {
      status = "music-quiz";
    } else if (hasFusionLine) {
      status = "fusion";
    } else if (isSaved) {
      status = "saved";
    }

    result[id] = { status, isSaved, foodQuiz, musicQuiz, hasFusionLine, conditionCount };
  }

  return result;
}

// Deduplicate fusion region list from plate selections
export function extractRegionsFromSelections(
  selections: Record<string, string>,
  dataSource: Record<string, { region: string; item: string }[]>
): string[] {
  const regions = new Set<string>();
  for (const [category, selectedItem] of Object.entries(selections)) {
    if (!selectedItem || !dataSource[category]) continue;
    const match = dataSource[category].find((d) => d.item === selectedItem);
    if (match) regions.add(match.region);
  }
  return Array.from(regions);
}