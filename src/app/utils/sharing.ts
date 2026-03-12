// Social sharing utilities for Culturae

export interface ShareData {
  title: string;
  text: string;
  url?: string;
}

const APP_URL = typeof window !== "undefined" ? window.location.origin : "https://culturae.app";

export function buildShareText(data: ShareData): string {
  return `${data.title}\n\n${data.text}\n\n${data.url || APP_URL}`;
}

export function shareToX(data: ShareData) {
  const text = encodeURIComponent(`${data.title}\n${data.text}`);
  const url = encodeURIComponent(data.url || APP_URL);
  window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank", "noopener,noreferrer");
}

export function shareToFacebook(data: ShareData) {
  const url = encodeURIComponent(data.url || APP_URL);
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, "_blank", "noopener,noreferrer");
}

export function shareToInstagram(_data: ShareData) {
  // Instagram doesn't have a direct web share URL — we copy to clipboard instead
  copyToClipboard(buildShareText(_data));
}

export function shareToTikTok(_data: ShareData) {
  // TikTok also doesn't have a direct web share URL — copy to clipboard
  copyToClipboard(buildShareText(_data));
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    return true;
  }
}

// Attempt native share, fallback to copy
export async function nativeShare(data: ShareData): Promise<boolean> {
  if (navigator.share) {
    try {
      await navigator.share({
        title: data.title,
        text: data.text,
        url: data.url || APP_URL,
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

// Build share data for different content types
export function buildFusionShareData(name: string, items: string[]): ShareData {
  return {
    title: `🍽 My Culturae Fusion: "${name}"`,
    text: items.slice(0, 5).join(" + ") + (items.length > 5 ? " + more..." : ""),
    url: `${APP_URL}/gallery`,
  };
}

export function buildQuizShareData(type: "music" | "food", resultTitle: string, percentage: number): ShareData {
  const emoji = type === "music" ? "🎵" : "🍽";
  return {
    title: `${emoji} My Culturae ${type === "music" ? "Musical" : "Culinary"} Kin: ${resultTitle} (${percentage}%)`,
    text: `I discovered my cultural identity through Culturae! Take the quiz to find yours.`,
    url: APP_URL,
  };
}

export function buildRegionShareData(regionName: string, stats: string): ShareData {
  return {
    title: `🌍 I'm drawn to ${regionName} on Culturae`,
    text: stats,
    url: `${APP_URL}/atlas`,
  };
}

export function buildAtlasShareData(): ShareData {
  return {
    title: "🗺 My Culturae Cultural Atlas",
    text: "Explore the world's cultures through food and music on Culturae!",
    url: `${APP_URL}/atlas`,
  };
}
