import type { LoadedCharacter } from "../types/character";
import AvatarImage from "./AvatarImage";
import "./CharacterList.scss";

interface CharacterListProps {
    charactersFolderPath: string;
    // Every character, in the order chosen in the settings. (Searching and
    // filtering happen on the library page.)
    characters: LoadedCharacter[];
    selectedFolderName: string | null;
    onCharacterSelected: (folderName: string) => void;
    onNewCharacterClicked: () => void;
    // Closes the open character and shows the library again.
    onBackToLibraryClicked: () => void;

    // Only filled while autosave is off: characters with edits not saved yet.
    unsavedFolderNames: string[];
    onSaveAllClicked: () => void;
}

function CharacterList({
    charactersFolderPath,
    characters,
    selectedFolderName,
    onCharacterSelected,
    onNewCharacterClicked,
    onBackToLibraryClicked,
    unsavedFolderNames,
    onSaveAllClicked,
}: CharacterListProps) {
    return (
        <div className="character-list">
            <button
                className="button-secondary"
                onClick={onBackToLibraryClicked}
            >
                ← Library
            </button>

            <button onClick={onNewCharacterClicked}>+ New character</button>

            {unsavedFolderNames.length > 0 && (
                <button onClick={onSaveAllClicked}>
                    Save all ({unsavedFolderNames.length})
                </button>
            )}

            <ul className="character-list__items">
                {characters.map((loadedCharacter) => {
                    const isSelected =
                        loadedCharacter.folderName === selectedFolderName;

                    return (
                        <li key={loadedCharacter.folderName}>
                            <button
                                className={
                                    isSelected
                                        ? "character-list__item character-list__item--selected"
                                        : "character-list__item"
                                }
                                onClick={() =>
                                    onCharacterSelected(
                                        loadedCharacter.folderName,
                                    )
                                }
                            >
                                <AvatarImage
                                    charactersFolderPath={charactersFolderPath}
                                    folderName={loadedCharacter.folderName}
                                    avatarFileName={
                                        loadedCharacter.character.avatarFileName
                                    }
                                    avatarCrop={
                                        loadedCharacter.character.avatarCrop
                                    }
                                    characterName={
                                        loadedCharacter.character.name
                                    }
                                    sizeInPixels={28}
                                />
                                <span className="character-list__item-name">
                                    {loadedCharacter.character.name ||
                                        "(unnamed)"}
                                </span>
                                {unsavedFolderNames.includes(
                                    loadedCharacter.folderName,
                                ) && (
                                    <span
                                        className="character-list__unsaved-dot"
                                        title="Unsaved changes"
                                        aria-label="Unsaved changes"
                                    >
                                        ●
                                    </span>
                                )}
                            </button>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

export default CharacterList;
