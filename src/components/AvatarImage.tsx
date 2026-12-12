import { useAvatarImageUrl } from "../hooks/useAvatarImageUrl";
import type { AvatarCrop } from "../types/character";
import CroppedImage from "./CroppedImage";
import "./AvatarImage.scss";

interface AvatarImageProps {
    charactersFolderPath: string;
    folderName: string,
    avatarFileName: string | null,
    // Which part of the picture is shown, or null for the middle of it.
    avatarCrop: AvatarCrop | null,
    characterName: string,
    // Without a size the picture fills the width of its container (used by the library tiles).
    sizeInPixels?: number,
    // false gives a square picture instead of a circle.
    isRound?: boolean,
}

// Builds the class names of the letter that stands in for a missing picture.
function getPlaceholderClassName(isRound: boolean, isFluid: boolean): string {
  const classNames = ["avatar-image", "avatar-image--placeholder"];
  if (!isRound) {
    classNames.push("avatar-image--square");
  }
  if (isFluid) {
    classNames.push("avatar-image--fluid");
  }
  return classNames.join(" ");
}

// A round picture of the character. Without an image it shows the first
// letter of the character's name instead.
function AvatarImage({
    charactersFolderPath,
    folderName,
    avatarFileName,
    avatarCrop,
    characterName,
    sizeInPixels,
    isRound = true,
}: AvatarImageProps) {
    const imageUrl = useAvatarImageUrl(charactersFolderPath, folderName, avatarFileName);

    if (imageUrl === null) {
        const firstLetter = characterName.trim().charAt(0).toUpperCase() || "?";

        return (
            <div
                className={getPlaceholderClassName(isRound, sizeInPixels === undefined)}
                style={
                    sizeInPixels === undefined
                        ? undefined
                        : { width: sizeInPixels, height: sizeInPixels, fontSize: sizeInPixels * 0.45 }
                }
            >
                {firstLetter}
            </div>
        );
    }

    return (
        <CroppedImage
            imageUrl={imageUrl}
            crop={avatarCrop}
            sizeInPixels={sizeInPixels}
            alt={`${characterName} avatar`}
            isRound={isRound}
        />
    )
}

export default AvatarImage;