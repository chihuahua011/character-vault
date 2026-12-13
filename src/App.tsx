import { getVersion } from "@tauri-apps/api/app";
import { useEffect, useRef, useState } from "react";
import AppTopBar from "./components/AppTopBar";
import AvatarCropDialog from "./components/AvatarCropDialog";
import CharacterEditor from "./components/CharacterEditor";
import CharacterList from "./components/CharacterList";
import ErrorBanner from "./components/ErrorBanner";
import FolderSetupPanel from "./components/FolderSetupPanel";
import LibraryPage from "./components/LibraryPage";
import SettingsPage from "./components/SettingsPage";
import { SettingsContext } from "./contexts/SettingsContext";
import { useCharacters } from "./hooks/useCharacters";
import { useSavedSettings } from "./hooks/useSavedSettings";
import {
    characterMatchesFilters,
    collectAllTags,
} from "./utils/characterFilter";
import {
    characterMatchesStatusFilter,
    countCharactersByStatus,
    type StatusFilter,
} from "./utils/characterStatus";
import { sortCharacters } from "./utils/characterSort";
import { snapToAllowedTileWidth } from "./utils/libraryTileSize";
import {
    askUserToPickFolder,
    checkFolder,
    loadSavedFolderPath,
    saveFolderPath,
} from "./services/charactersFolderService";
import {
    askUserToConfirm,
    askWhatToDoWithUnsavedChanges,
} from "./services/dialogService";
import {
    loadCustomSettingsFolderPath,
    readSettingsFileText,
    saveCustomSettingsFolderPath,
    writeSettings,
} from "./services/settingsService";
import {
    loadSavedTileWidth,
    saveTileWidth,
} from "./services/libraryViewService";
import { listenForCloseRequests } from "./services/windowService";
import type { SettingsFormValues } from "./types/appSettings";
import type { FolderCheckResult } from "./types/folderCheckResult";
import "./App.scss";

// True when the key was pressed while typing in a text box (or a similar field).
function isTypingInTextField(eventTarget: EventTarget | null): boolean {
    return (
        eventTarget instanceof HTMLElement &&
        (eventTarget.isContentEditable ||
            ["INPUT", "TEXTAREA", "SELECT"].includes(eventTarget.tagName))
    );
}

function App() {
    const [charactersFolderPath, setCharactersFolderPath] = useState<
        string | null
    >(null);
    const [folderCheckResult, setFolderCheckResult] =
        useState<FolderCheckResult | null>(null);
    // A folder chosen just for the settings file. null means: use the characters folder.
    const [customSettingsFolderPath, setCustomSettingsFolderPath] = useState<
        string | null
    >(loadCustomSettingsFolderPath);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    // Whether the window for cropping the open character's avatar is showing.
    const [isCropDialogOpen, setIsCropDialogOpen] = useState(false);
    const [hasUnsavedSettingsChanges, setHasUnsavedSettingsChanges] =
        useState(false);
    const [appVersion, setAppVersion] = useState<string | null>(null);
    const [searchText, setSearchText] = useState("");
    const [selectedFilterTags, setSelectedFilterTags] = useState<string[]>([]);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
    // How wide the tiles of the library are at least (the slider).
    const [tileMinWidthInPixels, setTileMinWidthInPixels] =
        useState(loadSavedTileWidth);

    // Only a folder that passed the check counts as usable.
    const usableFolderPath = folderCheckResult?.isUsable
        ? charactersFolderPath
        : null;

    // The settings file is read from its own folder, or else from the characters folder.
    const settingsFolderPath = customSettingsFolderPath ?? usableFolderPath;
    const { settings, settingsLoadError, applySettings } =
        useSavedSettings(settingsFolderPath);

    const {
        characters,
        selectedCharacter,
        errors,
        dismissError,
        selectCharacter,
        createCharacter,
        duplicateCharacter,
        deleteCharacter,
        updateCharacter,
        renameFolderToMatchName,
        chooseAvatarImage,
        removeAvatar,
        unsavedFolderNames,
        saveCharacterNow,
        saveAllUnsavedCharacters,
        saveWaitingAutosavesNow,
    } = useCharacters(usableFolderPath, {
        isAutosaveEnabled: settings.isAutosaveEnabled,
        autosaveDelayMilliseconds: settings.autosaveDelaySeconds * 1000,
        newCharacterFields: {
            personalityFields: settings.defaultPersonalityFields,
            contextFields: settings.defaultContextFields,
        },
    });

    // Everything below is worked out from the data on every render, so it can
    // never get out of date: nothing needs to be "kept in sync".
    const availableTags = collectAllTags(characters);

    // A tag filter only counts while some character still uses that tag.
    const activeFilterTags = selectedFilterTags.filter((tag) =>
        availableTags.includes(tag),
    );

    // The sidebar lists every character; the library only the ones that match
    // the search and the tag filters. Both use the order from the settings.
    const sortedCharacters = sortCharacters(
        characters,
        settings.characterSortOrder,
    );
    const visibleCharacters = sortedCharacters.filter(
        (loadedCharacter) =>
            characterMatchesFilters(
                loadedCharacter.character,
                searchText,
                activeFilterTags,
            ) &&
            characterMatchesStatusFilter(
                loadedCharacter.character.status,
                statusFilter,
            ),
    );
    const statusCounts = countCharactersByStatus(characters);

    // The sidebar (character list) only shows while a character is open.
    const isSidebarVisible =
        usableFolderPath !== null && selectedCharacter !== null;

    function handleTagToggled(tag: string) {
        setSelectedFilterTags(
            activeFilterTags.includes(tag)
                ? activeFilterTags.filter((activeTag) => activeTag !== tag)
                : [...activeFilterTags, tag],
        );
    }

    function handleTileMinWidthChanged(newWidthInPixels: number) {
        const allowedWidth = snapToAllowedTileWidth(newWidthInPixels);
        setTileMinWidthInPixels(allowedWidth);
        saveTileWidth(allowedWidth);
    }

    function handleClearFiltersClicked() {
        setSearchText("");
        setSelectedFilterTags([]);
        setStatusFilter("all");
    }

    // Ask Tauri which version this app is. It reads the number from tauri.conf.json.
    useEffect(() => {
        getVersion().then(setAppVersion);
    }, []);

    // Runs once when the app starts: reload the folder chosen last time.
    useEffect(() => {
        async function restoreSavedFolder() {
            const savedFolderPath = loadSavedFolderPath();
            if (savedFolderPath === null) {
                return;
            }

            setCharactersFolderPath(savedFolderPath);
            setFolderCheckResult(await checkFolder(savedFolderPath));
        }

        restoreSavedFolder();
    }, []);

    // Keyboard shortcuts (Cmd instead of Ctrl on a Mac):
    //   Ctrl+S        save the open character (only while autosave is off)
    //   Ctrl+Shift+S  save every character with unsaved changes (autosave off)
    //   Ctrl+N        new character
    //   Ctrl+,        open or close the settings page
    //   Escape        close the open character and go back to the library
    // Ctrl+S is always claimed, so the browser's own "save page" window never
    // appears. The other shortcuts do nothing while the crop window is open.
    // Escape only counts when nothing else wants it: not while typing in a
    // text box, not on the settings page, and not when another part of the app
    // already used the key (for example to cancel renaming a field).
    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                if (
                    !event.defaultPrevented &&
                    selectedCharacter !== null &&
                    !isSettingsOpen &&
                    !isCropDialogOpen &&
                    !isTypingInTextField(event.target)
                ) {
                    handleBackToLibraryClicked();
                }
                return;
            }

            if (!event.ctrlKey && !event.metaKey) {
                return;
            }

            const pressedKey = event.key.toLowerCase();

            if (pressedKey === "s") {
                event.preventDefault();
                if (settings.isAutosaveEnabled || isSettingsOpen) {
                    return;
                }

                if (event.shiftKey) {
                    saveAllUnsavedCharacters();
                } else if (selectedCharacter !== null) {
                    saveCharacterNow(selectedCharacter.folderName);
                }
            } else if (pressedKey === "n" && !event.shiftKey) {
                event.preventDefault();
                if (usableFolderPath !== null && !isCropDialogOpen) {
                    handleNewCharacterClicked();
                }
            } else if (pressedKey === ",") {
                event.preventDefault();
                if (!isCropDialogOpen) {
                    handleSettingsButtonClicked();
                }
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        // Removes the listener when the effect runs again, so there is only ever one.
        return () => window.removeEventListener("keydown", handleKeyDown);
    });

    // Decides whether the window may close. Closing is allowed once nothing can
    // be lost: with autosave on, edits that are still waiting are written first;
    // with autosave off, the user chooses to save, discard or stay.
    async function shouldCloseWindow(): Promise<boolean> {
        const askToCloseAnyway = () =>
            askUserToConfirm(
                "Some changes could not be saved (the reason is in the red box). Close anyway and lose them?",
            );

        if (settings.isAutosaveEnabled) {
            const everythingSaved = await saveWaitingAutosavesNow();
            return everythingSaved || (await askToCloseAnyway());
        }

        if (unsavedFolderNames.length === 0) {
            return true;
        }

        const unsavedNames = characters
            .filter((loadedCharacter) =>
                unsavedFolderNames.includes(loadedCharacter.folderName),
            )
            .map((loadedCharacter) => loadedCharacter.character.name);

        const choice = await askWhatToDoWithUnsavedChanges(unsavedNames);
        if (choice === "cancel") {
            return false;
        }
        if (choice === "discard") {
            return true;
        }

        const everythingSaved = await saveAllUnsavedCharacters();
        return everythingSaved || (await askToCloseAnyway());
    }

    // The listener below is set up only once, but it must always use the newest
    // version of the function above (which sees the newest unsaved changes).
    // A ref holds the newest version, and this effect keeps it up to date.
    const shouldCloseWindowRef = useRef(shouldCloseWindow);
    useEffect(() => {
        shouldCloseWindowRef.current = shouldCloseWindow;
    });

    useEffect(() => {
        let stopListening: (() => void) | null = null;
        let wasCleanedUp = false;

        listenForCloseRequests(() => shouldCloseWindowRef.current())
            .then((unlisten) => {
                // The effect may already have been cleaned up while we were waiting.
                if (wasCleanedUp) {
                    unlisten();
                } else {
                    stopListening = unlisten;
                }
            })
            .catch((error) =>
                console.warn("Could not listen for the window closing.", error),
            );

        return () => {
            wasCleanedUp = true;
            stopListening?.();
        };
    }, []);

    // A new picture always gets the crop window straight away, so the user can
    // choose which part of it is shown.
    async function handleChooseAvatarClicked(folderName: string) {
        const wasPictureChanged = await chooseAvatarImage(folderName);
        if (wasPictureChanged) {
            setIsCropDialogOpen(true);
        }
    }

    async function handleChooseFolderClicked() {
        const chosenFolderPath = await askUserToPickFolder();
        if (chosenFolderPath === null) {
            return;
        }

        const checkResult = await checkFolder(chosenFolderPath);
        setFolderCheckResult(checkResult);

        if (checkResult.isUsable) {
            setCharactersFolderPath(chosenFolderPath);
            saveFolderPath(chosenFolderPath);
        }
    }

    // Called by the settings page. Resolves to an error message, or to null when
    // everything was saved and applied. Nothing is applied unless the file was written.
    async function handleSaveSettings(
        newValues: SettingsFormValues,
    ): Promise<string | null> {
        const { charactersFolderPath: newCharactersFolderPath } = newValues;
        const newSettingsFolderPath =
            newValues.customSettingsFolderPath ?? newCharactersFolderPath;
        if (
            newCharactersFolderPath === null ||
            newSettingsFolderPath === null
        ) {
            return "Choose a characters folder first.";
        }

        // Unsaved edits live only in memory. Pointing the app at another folder drops them.
        if (
            newCharactersFolderPath !== charactersFolderPath &&
            unsavedFolderNames.length > 0
        ) {
            const userConfirmed = await askUserToConfirm(
                "Some characters have unsaved changes, and they will be lost if you change the characters folder. Continue?",
            );
            if (!userConfirmed) {
                return "Saving was cancelled.";
            }
        }

        try {
            // Never silently replace a settings file that already exists elsewhere.
            if (newSettingsFolderPath !== settingsFolderPath) {
                const existingFileText = await readSettingsFileText(
                    newSettingsFolderPath,
                );
                if (existingFileText !== null) {
                    const userConfirmed = await askUserToConfirm(
                        `There is already a settings file in "${newSettingsFolderPath}". Replace it with your current settings?`,
                    );
                    if (!userConfirmed) {
                        return "Saving was cancelled.";
                    }
                }
            }

            await writeSettings(newSettingsFolderPath, newValues.settings);
        } catch (error) {
            return `Could not save the settings: ${String(error)}`;
        }

        // The file is written, so now the new values can be used and remembered.
        saveFolderPath(newCharactersFolderPath);
        saveCustomSettingsFolderPath(newValues.customSettingsFolderPath);
        setCharactersFolderPath(newCharactersFolderPath);
        setFolderCheckResult({
            isUsable: true,
            message: "Folder is ready to use.",
        });
        setCustomSettingsFolderPath(newValues.customSettingsFolderPath);
        applySettings(newValues.settings);
        return null;
    }

    // Leaving the settings page with unsaved changes asks first.
    // Resolves to false when the user decided to stay.
    async function leaveSettingsIfAllowed(): Promise<boolean> {
        if (!isSettingsOpen) {
            return true;
        }

        if (hasUnsavedSettingsChanges) {
            const userConfirmed = await askUserToConfirm(
                "You have unsaved settings changes. Discard them?",
            );
            if (!userConfirmed) {
                return false;
            }
        }

        setIsSettingsOpen(false);
        return true;
    }

    async function handleSettingsButtonClicked() {
        if (isSettingsOpen) {
            await leaveSettingsIfAllowed();
        } else {
            setIsSettingsOpen(true);
        }
    }

    async function handleCharacterSelected(folderName: string) {
        if (await leaveSettingsIfAllowed()) {
            selectCharacter(folderName);
        }
    }

    // Closes the open character. The library takes its place, and edits that
    // are not saved yet stay in memory (with a dot on the character's tile).
    async function handleBackToLibraryClicked() {
        if (await leaveSettingsIfAllowed()) {
            selectCharacter(null);
        }
    }

    // Duplicating from the library keeps you in the library, where the copy
    // appears as a new tile. (The hook opens the copy, so go back right away.)
    async function handleDuplicateFromLibraryClicked(folderName: string) {
        await duplicateCharacter(folderName);
        selectCharacter(null);
    }

    async function handleNewCharacterClicked() {
        if (await leaveSettingsIfAllowed()) {
            createCharacter();
        }
    }

    async function handleDeleteClicked(
        folderName: string,
        characterName: string,
    ) {
        const userConfirmed =
            !settings.confirmBeforeDeleting ||
            (await askUserToConfirm(
                `Delete "${characterName}" and all of its files? This cannot be undone.`,
            ));

        if (userConfirmed) {
            await deleteCharacter(folderName);
        }
    }

    // The main area shows one of four things.
    function renderMainArea() {
        if (isSettingsOpen) {
            return (
                <SettingsPage
                    appliedValues={{
                        settings,
                        charactersFolderPath,
                        customSettingsFolderPath,
                    }}
                    settingsLoadError={settingsLoadError}
                    onSave={handleSaveSettings}
                    onCloseClicked={leaveSettingsIfAllowed}
                    onHasUnsavedChangesChanged={setHasUnsavedSettingsChanges}
                />
            );
        }

        if (usableFolderPath === null) {
            return (
                <FolderSetupPanel
                    charactersFolderPath={charactersFolderPath}
                    folderCheckResult={folderCheckResult}
                    onChooseFolderClicked={handleChooseFolderClicked}
                />
            );
        }

        if (selectedCharacter === null) {
            return (
                <LibraryPage
                    charactersFolderPath={usableFolderPath}
                    characters={visibleCharacters}
                    totalCharacterCount={characters.length}
                    onCharacterOpened={handleCharacterSelected}
                    onNewCharacterClicked={handleNewCharacterClicked}
                    onDuplicateClicked={handleDuplicateFromLibraryClicked}
                    onDeleteClicked={handleDeleteClicked}
                    searchText={searchText}
                    onSearchTextChanged={setSearchText}
                    availableTags={availableTags}
                    activeTags={activeFilterTags}
                    onTagToggled={handleTagToggled}
                    onClearFiltersClicked={handleClearFiltersClicked}
                    statusFilter={statusFilter}
                    onStatusFilterChanged={setStatusFilter}
                    statusCounts={statusCounts}
                    unsavedFolderNames={unsavedFolderNames}
                    tileMinWidthInPixels={tileMinWidthInPixels}
                    onTileMinWidthChanged={handleTileMinWidthChanged}
                />
            );
        }

        const { folderName, character } = selectedCharacter;

        return (
            <CharacterEditor
                charactersFolderPath={usableFolderPath}
                folderName={folderName}
                // The key must stay the same when the folder is renamed, otherwise React
                // would treat it as a new editor and reset the open tab. createdAt never changes.
                key={character.createdAt}
                character={character}
                onNameChanged={(newName) =>
                    updateCharacter(folderName, { name: newName })
                }
                onNameEditingFinished={() =>
                    renameFolderToMatchName(folderName)
                }
                onTagsChanged={(newTags) =>
                    updateCharacter(folderName, { tags: newTags })
                }
                onStatusChanged={(newStatus) =>
                    updateCharacter(folderName, { status: newStatus })
                }
                onChooseAvatarClicked={() =>
                    handleChooseAvatarClicked(folderName)
                }
                onCropAvatarClicked={() => setIsCropDialogOpen(true)}
                onRemoveAvatarClicked={() => removeAvatar(folderName)}
                onPersonalityFieldsChanged={(newFields) =>
                    updateCharacter(folderName, {
                        personalityFields: newFields,
                    })
                }
                onContextFieldsChanged={(newFields) =>
                    updateCharacter(folderName, { contextFields: newFields })
                }
                onGreetingsChanged={(newGreetings) =>
                    updateCharacter(folderName, { greetings: newGreetings })
                }
                hasUnsavedChanges={unsavedFolderNames.includes(folderName)}
                onSaveClicked={() => saveCharacterNow(folderName)}
                onDuplicateClicked={() => duplicateCharacter(folderName)}
                onDeleteClicked={() =>
                    handleDeleteClicked(folderName, character.name)
                }
            />
        );
    }

    return (
        <div className="app-layout">
            {/* The sidebar is only there while a character is open. */}
            {usableFolderPath !== null && selectedCharacter !== null && (
                <aside className="app-layout__sidebar">
                    <h1 className="app-layout__title">Character Vault</h1>

                    <CharacterList
                        charactersFolderPath={usableFolderPath}
                        characters={sortedCharacters}
                        selectedFolderName={selectedCharacter.folderName}
                        onCharacterSelected={handleCharacterSelected}
                        onNewCharacterClicked={handleNewCharacterClicked}
                        onBackToLibraryClicked={handleBackToLibraryClicked}
                        unsavedFolderNames={unsavedFolderNames}
                        onSaveAllClicked={saveAllUnsavedCharacters}
                    />

                    <button
                        className="button-secondary app-layout__settings-button"
                        onClick={handleSettingsButtonClicked}
                    >
                        Settings
                    </button>

                    {appVersion !== null && (
                        <p className="app-layout__version">
                            Version {appVersion}
                        </p>
                    )}
                </aside>
            )}

            <div className="app-layout__body">
                {/* Without the sidebar, the title, version and Settings button live in a top bar. */}
                {!isSidebarVisible && (
                    <AppTopBar
                        appVersion={appVersion}
                        unsavedCount={unsavedFolderNames.length}
                        onSaveAllClicked={saveAllUnsavedCharacters}
                        onSettingsClicked={handleSettingsButtonClicked}
                    />
                )}

                <main className="app-layout__content">
                    <ErrorBanner
                        errors={errors}
                        onDismissClicked={dismissError}
                    />
                    <SettingsContext.Provider value={settings}>
                        {renderMainArea()}
                    </SettingsContext.Provider>
                </main>
            </div>

            {isCropDialogOpen &&
                usableFolderPath !== null &&
                selectedCharacter !== null &&
                selectedCharacter.character.avatarFileName !== null && (
                    <AvatarCropDialog
                        // A different picture starts the dialog over.
                        key={selectedCharacter.character.avatarFileName}
                        charactersFolderPath={usableFolderPath}
                        folderName={selectedCharacter.folderName}
                        avatarFileName={
                            selectedCharacter.character.avatarFileName
                        }
                        characterName={selectedCharacter.character.name}
                        initialCrop={selectedCharacter.character.avatarCrop}
                        onSaveClicked={(newCrop) => {
                            updateCharacter(selectedCharacter.folderName, {
                                avatarCrop: newCrop,
                            });
                            setIsCropDialogOpen(false);
                        }}
                        onCancelClicked={() => setIsCropDialogOpen(false)}
                    />
                )}
        </div>
    );
}

export default App;
