// The size of the tiles on the library page can be changed with a slider.
// The size is the SMALLEST width a tile may have: the grid then fits as many
// columns as it can and shares the leftover space between them.

export const MIN_TILE_WIDTH_IN_PIXELS = 140;
export const MAX_TILE_WIDTH_IN_PIXELS = 360;
export const TILE_WIDTH_STEP_IN_PIXELS = 20;
export const DEFAULT_TILE_WIDTH_IN_PIXELS = 220;

// Turns anything (a saved text, a number, nothing) into a width the slider can
// show: a number between the minimum and the maximum, on a step of the slider.
// Anything that is not a number becomes the default width.
export function snapToAllowedTileWidth(value: unknown): number {
    const wantedWidth = typeof value === "string" ? Number(value) : value;

    // Number("") is 0 and Number("abc") is NaN, so only real numbers pass.
    if (
        typeof wantedWidth !== "number" ||
        !Number.isFinite(wantedWidth) ||
        (typeof value === "string" && value.trim() === "")
    ) {
        return DEFAULT_TILE_WIDTH_IN_PIXELS;
    }

    const clampedWidth = Math.min(
        MAX_TILE_WIDTH_IN_PIXELS,
        Math.max(MIN_TILE_WIDTH_IN_PIXELS, wantedWidth),
    );

    // Counts the steps from the minimum, rounds to the nearest step, and
    // converts back to pixels.
    const stepsFromMinimum = Math.round(
        (clampedWidth - MIN_TILE_WIDTH_IN_PIXELS) / TILE_WIDTH_STEP_IN_PIXELS,
    );
    return (
        MIN_TILE_WIDTH_IN_PIXELS + stepsFromMinimum * TILE_WIDTH_STEP_IN_PIXELS
    );
}

// How many tags a tile shows. Three fit on a tile of the default size; on
// smaller tiles they would be squeezed into unreadable little chips, so fewer
// are shown (the rest is summarized as "+2").
export function getVisibleTagCount(tileWidthInPixels: number): number {
    if (tileWidthInPixels >= 220) {
        return 3;
    }
    if (tileWidthInPixels >= 180) {
        return 2;
    }
    return 1;
}
