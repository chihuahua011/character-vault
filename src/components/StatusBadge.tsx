import type { CharacterStatus } from "../types/character";
import { STATUS_LABELS } from "../utils/characterStatus";
import "./StatusBadge.scss";

interface StatusBadgeProps {
    status: CharacterStatus;
}

// A small coloured label with the status of a character.
function StatusBadge({ status }: StatusBadgeProps) {
    return (
        <span className={`status-badge status-badge--${status}`}>
            {STATUS_LABELS[status]}
        </span>
    );
}

export default StatusBadge;
