import { useState } from "react";
import Icon from "../../../components/ui/Icon";

interface ProfileAvatarProps {
  name: string;
  imageUrl?: string;
  size?: "navigation" | "profile";
  onClick?: () => void;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function getImageSource(imageUrl: string): string {
  if (/^(https?:|data:|blob:)/i.test(imageUrl)) return imageUrl;

  const apiUrl = import.meta.env.VITE_API_URL;
  if (!apiUrl) return imageUrl;

  try {
    return new URL(imageUrl, apiUrl).toString();
  } catch {
    return imageUrl;
  }
}

export default function ProfileAvatar({
  name,
  imageUrl,
  size = "navigation",
  onClick,
}: ProfileAvatarProps) {
  const [failedImageUrl, setFailedImageUrl] = useState("");
  const showImage = Boolean(imageUrl) && failedImageUrl !== imageUrl;
  const sizeClass =
    size === "profile"
      ? "h-24 w-24 text-2xl sm:h-28 sm:w-28"
      : "h-9 w-9 text-xs";

  const avatar = (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-tint font-bold text-ocean ${sizeClass} ${
        size === "profile" ? "border-4 border-surface shadow-md" : ""
      }`}
    >
      {showImage ? (
        <img
          src={getImageSource(imageUrl ?? "")}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setFailedImageUrl(imageUrl ?? "")}
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );

  if (!onClick) return avatar;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Change profile picture"
      title="Change profile picture"
      className="group relative inline-flex rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
    >
      {avatar}
      <span className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface bg-ocean text-primary-foreground shadow-sm transition-colors group-hover:bg-brand-dark">
        <Icon name="photo_camera" className="text-base" />
      </span>
    </button>
  );
}
