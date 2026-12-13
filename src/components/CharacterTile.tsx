import { useMemo } from "react";
import type { Character } from "../types/character";
import { formatEverything } from "../utils/exportFormatters";
import { countApproximateTokens } from "../utils/tokenCounter";
import AvatarImage from "./AvatarImage";
import StatusBadge from "./StatusBadge";
import TokenCount from "./TokenCount";
import "./CharacterTile.scss";

interface CharacterTileProps {
    charactersFolderPath: string;
    folderName: string;
    character: Character;
    // Only true while autosave is off and this character has edits not saved yet.
    hasUnsavedChanges: boolean;
    // More tags than this are replaced by a "+3" chip, so a character with many
    // tags does not make its tile taller than the others.
    maxVisibleTags: number;
    onOpenClicked: () => void;
    onDuplicateClicked: () => void;
    onDeleteClicked: () => void;
}

// One character in the library: a big picture, the name, the first few tags
// and the size of the whole character in tokens.
function CharacterTile({
    charactersFolderPath,
    folderName,
    character,
    hasUnsavedChanges,
    maxVisibleTags,
    onOpenClicked,
    onDuplicateClicked,
    onDeleteClicked,
}: CharacterTileProps) {
    // The count is the size of the "Everything" text of the Export tab in plain
    // text. The plain text format is used on purpose, so the number does not
    // change when the user picks another format in the settings.
    // useMemo remembers the result, so the text is only measured again when
    // this character changes (not on every keystroke in the search box).
    const tokenCount = useMemo(
        () => countApproximateTokens(formatEverything(character, "plain-text")),
        [character],
    );

    const visibleTags = character.tags.slice(0, maxVisibleTags);
    const hiddenTags = character.tags.slice(maxVisibleTags);
    const displayName = character.name || "(unnamed)";

    return (
        <li className="character-tile">
            {/* The open button and the two action buttons are siblings: a
                button inside a button is not allowed in HTML. */}
            <button
                className="character-tile__open-button"
                onClick={onOpenClicked}
            >
                <span className="character-tile__picture">
                    <AvatarImage
                        charactersFolderPath={charactersFolderPath}
                        folderName={folderName}
                        avatarFileName={character.avatarFileName}
                        avatarCrop={character.avatarCrop}
                        characterName={character.name}
                        isRound={false}
                    />
                    {/* Characters that are still in progress get no badge, to keep the tiles calm. */}
                    {character.status !== "in-progress" && (
                        <span className="character-tile__status">
                            <StatusBadge status={character.status} />
                        </span>
                    )}
                </span>
                <span className="character-tile__details">
                    <span className="character-tile__name" title={displayName}>
                        {displayName}
                    </span>
                    <span className="character-tile__tags">
                        {visibleTags.map((tag) => (
                            <span key={tag} className="character-tile__tag">
                                {tag}
                            </span>
                        ))}
                        {hiddenTags.length > 0 && (
                            <span
                                className="character-tile__tag character-tile__tag--more"
                                title={hiddenTags.join(", ")}
                            >
                                +{hiddenTags.length}
                            </span>
                        )}
                    </span>
                    <TokenCount count={tokenCount} />
                </span>
            </button>

            {hasUnsavedChanges && (
                <span
                    className="character-tile__unsaved-dot"
                    title="Unsaved changes"
                    aria-label="Unsaved changes"
                >
                    ●
                </span>
            )}

            <div className="character-tile__actions">
                <button
                    className="button-secondary character-tile__action-button"
                    onClick={onDuplicateClicked}
                    aria-label={`Duplicate ${displayName}`}
                >
                    Duplicate
                </button>
                <button
                    className="button-danger character-tile__action-button"
                    onClick={onDeleteClicked}
                    aria-label={`Delete ${displayName}`}
                >
                    Delete
                </button>
            </div>
        </li>
    );
}

export default CharacterTile;
