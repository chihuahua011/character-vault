import type { CSSProperties } from "react";
import type { LoadedCharacter } from "../types/character";
import {
    STATUS_FILTERS,
    STATUS_LABELS,
    type StatusFilter,
} from "../utils/characterStatus";
import {
    getVisibleTagCount,
    MAX_TILE_WIDTH_IN_PIXELS,
    MIN_TILE_WIDTH_IN_PIXELS,
    TILE_WIDTH_STEP_IN_PIXELS,
} from "../utils/libraryTileSize";
import CharacterTile from "./CharacterTile";
import "./LibraryPage.scss";

interface LibraryPageProps {
    charactersFolderPath: string;
    // Only the characters that pass the current search and tag filters,
    // already in the order chosen in the settings.
    characters: LoadedCharacter[];
    // How many characters exist in total, so "nothing created yet" can be told
    // apart from "nothing matches the search".
    totalCharacterCount: number;
    onCharacterOpened: (folderName: string) => void;
    onNewCharacterClicked: () => void;
    onDuplicateClicked: (folderName: string) => void;
    onDeleteClicked: (folderName: string, characterName: string) => void;

    searchText: string;
    onSearchTextChanged: (newSearchText: string) => void;
    // Every tag in use, and the ones currently used as filters.
    availableTags: string[];
    activeTags: string[];
    onTagToggled: (tag: string) => void;
    onClearFiltersClicked: () => void;
    // Show every character, or only the ones in one status. The counts are
    // for the buttons, e.g. "Completed (3)".
    statusFilter: StatusFilter;
    onStatusFilterChanged: (newStatusFilter: StatusFilter) => void;
    statusCounts: Record<StatusFilter, number>;

    // Only filled while autosave is off: characters with edits not saved yet.
    unsavedFolderNames: string[];

    // The smallest width a tile may have, set with the slider in the toolbar.
    tileMinWidthInPixels: number;
    onTileMinWidthChanged: (newWidthInPixels: number) => void;
}

// The start screen: every character as a tile in a grid, with the search box
// and the tag filters on top
function LibraryPage({
    charactersFolderPath,
    characters,
    totalCharacterCount,
    onCharacterOpened,
    onNewCharacterClicked,
    onDuplicateClicked,
    onDeleteClicked,
    searchText,
    onSearchTextChanged,
    availableTags,
    activeTags,
    onTagToggled,
    onClearFiltersClicked,
    statusFilter,
    onStatusFilterChanged,
    statusCounts,
    unsavedFolderNames,
    tileMinWidthInPixels,
    onTileMinWidthChanged,
}: LibraryPageProps) {
    const isFilterActive =
        searchText.trim() !== "" ||
        activeTags.length > 0 ||
        statusFilter !== "all";

    function renderGridOrMessage() {
        if (totalCharacterCount === 0) {
            return (
                <p className="library-page__empty">
                    No characters yet. Create your first one with "+ New
                    character".
                </p>
            )
        }

        if (characters.length === 0) {
            return <p className="library-page__empty">No characters match.</p>;
        }

        return (
            <ul
                className="library-page__grid"
                // A CSS variable carries the chosen size into the stylesheet.
                style={
                    {
                        "--tile-min-width": `${tileMinWidthInPixels}px`,
                    } as CSSProperties
                }
            >
                {characters.map((loadedCharacter) => (
                    <CharacterTile
                        key={loadedCharacter.folderName}
                        charactersFolderPath={charactersFolderPath}
                        folderName={loadedCharacter.folderName}
                        character={loadedCharacter.character}
                        hasUnsavedChanges={unsavedFolderNames.includes(
                            loadedCharacter.folderName,
                        )}
                        maxVisibleTags={getVisibleTagCount(
                            tileMinWidthInPixels,
                        )}
                        onOpenClicked={() =>
                            onCharacterOpened(loadedCharacter.folderName)
                        }
                        onDuplicateClicked={() =>
                            onDuplicateClicked(loadedCharacter.folderName)
                        }
                        onDeleteClicked={() =>
                            onDeleteClicked(
                                loadedCharacter.folderName,
                                loadedCharacter.character.name,
                            )
                        }
                    />
                ))}
            </ul>
        );
    }

    return (
        <section className="library-page">
            <div className="library-page__toolbar">
                <input
                    className="library-page__search"
                    type="search"
                    value={searchText}
                    placeholder="Search characters..."
                    onChange={(event) =>
                        onSearchTextChanged(event.target.value)
                    }
                />
                <label className="library-page__tile-size">
                    Tile size
                    <input
                        type="range"
                        min={MIN_TILE_WIDTH_IN_PIXELS}
                        max={MAX_TILE_WIDTH_IN_PIXELS}
                        step={TILE_WIDTH_STEP_IN_PIXELS}
                        value={tileMinWidthInPixels}
                        onChange={(event) =>
                            onTileMinWidthChanged(Number(event.target.value))
                        }
                    />
                </label>
                <button onClick={onNewCharacterClicked}>+ New character</button>
            </div>

            {totalCharacterCount > 0 && (
                <div
                    className="library-page__status-filter"
                    role="group"
                    aria-label="Filter by status"
                >
                    {STATUS_FILTERS.map((filter) => (
                        <button
                            key={filter}
                            className={
                                filter === statusFilter
                                    ? "library-page__status-button library-page__status-button--active"
                                    : "library-page__status-button"
                            }
                            aria-pressed={filter === statusFilter}
                            onClick={() => onStatusFilterChanged(filter)}
                        >
                            {filter === "all" ? "All" : STATUS_LABELS[filter]} (
                            {statusCounts[filter]})
                        </button>
                    ))}
                </div>
            )}

            {availableTags.length > 0 && (
                <div className="library-page__tags">
                    {availableTags.map((tag) => (
                        <button
                            key={tag}
                            className={
                                activeTags.includes(tag)
                                    ? "library-page__tag library-page__tag--active"
                                    : "library-page__tag"
                            }
                            onClick={() => onTagToggled(tag)}
                        >
                            {tag}
                        </button>
                    ))}
                </div>
            )}

            {isFilterActive && (
                <div>
                    <button
                        className="button-secondary"
                        onClick={onClearFiltersClicked}
                    >
                        Clear search and filters
                    </button>
                </div>
            )}

            {renderGridOrMessage()}
        </section>
    );
}

export default LibraryPage;