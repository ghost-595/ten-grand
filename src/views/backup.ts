import type { SavedData } from "../storage/savedData.ts";

/** Offers the history as a file, through the share sheet on phones or as a download elsewhere. */
export async function shareBackup({ history }: SavedData): Promise<void> {
  const backup: SavedData = { currentGame: null, history, lastPlayerNames: [] };
  const date = new Date().toLocaleDateString("sv"); // Swedish dates are YYYY-MM-DD, in local time.
  const file = new File([JSON.stringify(backup)], `ten-grand-${date}.json`, { type: "application/json" });

  const isTouchDevice = matchMedia("(pointer: coarse)").matches;
  if (isTouchDevice && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return; // The user cancelled.
    }
  }

  const url = URL.createObjectURL(file);
  const link = Object.assign(document.createElement("a"), { href: url, download: file.name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
