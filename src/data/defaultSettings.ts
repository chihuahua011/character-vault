// The settings a fresh install starts with, and what is used for any setting
// that is missing from (or broken in) settings.json.
import type { AppSettings, DefaultFieldDefinition } from "../types/appSettings";

export const CURRENT_SETTINGS_SCHEMA_VERSION = 1;

function createBuiltInField(key: string, label: string): DefaultFieldDefinition {
    return { key, label, isCustom: false };
}

// The fields the app comes with. "Reset to the built-in fields" on the
// settings page brings these back.
export const BUILT_IN_PERSONALITY_FIELDS: DefaultFieldDefinition[] = [
    createBuiltInField("appearance", "Appearance"),
    createBuiltInField("personality", "Personality"),
    createBuiltInField("quirks", "Quirks"),
    createBuiltInField("backstory", "Backstory"),
    createBuiltInField("goals", "Goals"),
    createBuiltInField("clothes", "Clothes"),
    createBuiltInField("likes-dislikes", "Likes/Dislikes"),
    createBuiltInField("relationships", "Relationships"),
    createBuiltInField("speech-style", "Speech style"),
];

export const BUILT_IN_CONTEXT_FIELDS: DefaultFieldDefinition[] = [
    createBuiltInField("context", "Context"),
    createBuiltInField("setting", "Setting"),
    createBuiltInField("engagement", "Engagement"),
    createBuiltInField("system-rules", "System rules"),
];

export const DEFAULT_SETTINGS: AppSettings = {
    schemaVersion: CURRENT_SETTINGS_SCHEMA_VERSION,
    isAutosaveEnabled: true,
    autosaveDelaySeconds: 0.5,
    confirmBeforeDeleting: true,
    defaultExportFormat: "plain-text",
    characterSortOrder: "name",
    defaultPersonalityFields: BUILT_IN_PERSONALITY_FIELDS,
    defaultContextFields: BUILT_IN_CONTEXT_FIELDS,
};