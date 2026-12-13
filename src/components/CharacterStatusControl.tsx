import type { CharacterStatus } from "../types/character";
import { getMainStatusAction } from "../utils/characterStatus";
import StatusBadge from "./StatusBadge";
import "./CharacterStatusControl.scss";

interface CharacterStatusControlProps {
    status: CharacterStatus;
    onStatusChanged: (newStatus: CharacterStatus) => void;
}

// The status of the open character and the buttons that change it:
//   in progress -> "Mark as completed"
//   completed   -> "Mark as updated" (when the finished character was changed)
//   updated     -> "Mark as completed" (the changes are done)
// Once a character has left "in progress", "Back to in progress" undoes it.
function CharacterStatusControl({
    status,
    onStatusChanged,
}: CharacterStatusControlProps) {
    const mainAction = getMainStatusAction(status);

    return (
        <div className="character-status-control">
            <StatusBadge status={status} />
            <button
                className="button-secondary character-status-control__button"
                title={mainAction.hint}
                onClick={() => onStatusChanged(mainAction.nextStatus)}
            >
                {mainAction.buttonLabel}
            </button>
            {status !== "in-progress" && (
                <button
                    className="button-secondary character-status-control__button"
                    onClick={() => onStatusChanged("in-progress")}
                >
                    Back to in progress
                </button>
            )}
        </div>
    );
}

export default CharacterStatusControl;
