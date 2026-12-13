// Remembers how the library page looks between app launches.
// This is a personal view preference (like the window size), so it is kept by
// the app itself instead of in settings.json, and it applies at once without
// the "Save settings" button.
import {
    DEFAULT_TILE_WIDTH_IN_PIXELS,
    snapToAllowedTileWidth,
} from "../utils/libraryTileSize";

// The name under which the tile size is remembered.
const TILE_WIDTH_STORAGE_KEY = "libraryTileWidth";

// The saved tile size, or the default one on the first launch (or when the
// saved value is not usable).
export function loadSavedTileWidth(): number {
    const savedText = localStorage.getItem(TILE_WIDTH_STORAGE_KEY);
    if (savedText === null) {
        return DEFAULT_TILE_WIDTH_IN_PIXELS;
    }

    return snapToAllowedTileWidth(savedText);
}

export function saveTileWidth(tileWidthInPixels: number): void {
    localStorage.setItem(TILE_WIDTH_STORAGE_KEY, String(tileWidthInPixels));
}
