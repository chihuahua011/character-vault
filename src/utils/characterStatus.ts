// Where a character is in its life: still being written, finished, or finished
// and changed again afterwards. The user moves a character between these
// states with the buttons in the editor, nothing happens automatically.
import type { CharacterStatus, LoadedCharacter } from "../types/character";

// The words shown on the screen.
export const STATUS_LABELS: Record<CharacterStatus, string> = {
    "in-progress": "In progress",
    completed: "Completed",
    updated: "Updated",
};

// The library can show every character, or only the ones in one status.
export type StatusFilter = "all" | CharacterStatus;

// The order of the filter buttons in the library.
export const STATUS_FILTERS: StatusFilter[] = [
    "all",
    "in-progress",
    "completed",
    "updated",
];

// Turns whatever was read from a file into a valid status. Files from before
// statuses existed (or with a misspelled value) count as "in progress".
export function sanitizeCharacterStatus(value: unknown): CharacterStatus {
    if (value === "completed" || value === "updated") {
        return value;
    }

    return "in-progress";
}

// What the main button in the editor does for each status.
export interface StatusAction {
    buttonLabel: string;
    nextStatus: CharacterStatus;
    // Shown when the mouse rests on the button.
    hint: string;
}

export function getMainStatusAction(status: CharacterStatus): StatusAction {
    if (status === "in-progress") {
        return {
            buttonLabel: "Mark as completed",
            nextStatus: "completed",
            hint: "This character is finished.",
        };
    }

    if (status === "completed") {
        return {
            buttonLabel: "Mark as updated",
            nextStatus: "updated",
            hint: "You changed this finished character. Use it to remember that the new version still has to be used (for example copied into your chatbot).",
        };
    }

    // status === "updated"
    return {
        buttonLabel: "Mark as completed",
        nextStatus: "completed",
        hint: "The changes are done and used. The character counts as completed again.",
    };
}

export function characterMatchesStatusFilter(
    status: CharacterStatus,
    statusFilter: StatusFilter,
): boolean {
    return statusFilter === "all" || status === statusFilter;
}

// How many characters there are for each filter button, for example
// { all: 5, "in-progress": 2, completed: 2, updated: 1 }.
export function countCharactersByStatus(
    characters: LoadedCharacter[],
): Record<StatusFilter, number> {
    const counts: Record<StatusFilter, number> = {
        all: characters.length,
        "in-progress": 0,
        completed: 0,
        updated: 0,
    };

    for (const loadedCharacter of characters) {
        counts[loadedCharacter.character.status] += 1;
    }

    return counts;
}
