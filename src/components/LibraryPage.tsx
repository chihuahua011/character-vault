import type { LoadedCharacter } from "../types/character";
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

    // Only filled while autosave is off: characters with edits not saved yet.
    unsavedFolderNames: string[];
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
    unsavedFolderNames,
}: LibraryPageProps) {
    const isFilterActive = searchText.trim() !== "" || activeTags.length > 0;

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
            <ul className="library-page__grid">
                {characters.map((loadedCharacter) => (
                    <CharacterTile
                        key={loadedCharacter.folderName}
                        charactersFolderPath={charactersFolderPath}
                        folderName={loadedCharacter.folderName}
                        character={loadedCharacter.character}
                        hasUnsavedChanges={unsavedFolderNames.includes(
                            loadedCharacter.folderName,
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
                <button onClick={onNewCharacterClicked}>+ New character</button>
            </div>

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