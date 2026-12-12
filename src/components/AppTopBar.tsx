import "./AppTopBar.scss";

interface AppTopBarProps {
    // null until tauri has told us the version
    appVersion: string | null;
    // How many characters have edits that are not saved yet (autosave off)
    unsavedCount: number;
    onSaveAllClicked: () => void;
    onSettingsClicked: () => void;
}

// The bar on top of every screen that has no sidebar (the library, the folder
// setup and the settings opened from the library)
function AppTopBar({
    appVersion,
    unsavedCount,
    onSaveAllClicked,
    onSettingsClicked
}: AppTopBarProps) {
    return (
        <header className="app-top-bar">
            <h1 className="app-top-bar__title">Character Vault</h1>
            {appVersion !== null && (
                <span className="app-top-bar__version">
                    Version {appVersion}
                </span>
            )}

            <div className="app-top-bar__actions">
                {unsavedCount > 0 && (
                    <button onClick={onSaveAllClicked}>
                        Save all ({unsavedCount})
                    </button>
                )}
                <button
                    className="button-secondary"
                    onClick={onSettingsClicked}
                >
                    Settings
                </button>
            </div>
        </header>
    )
}

export default AppTopBar;