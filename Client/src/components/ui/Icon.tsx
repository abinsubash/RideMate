interface IconProps {
  name: string;
  filled?: boolean;
  className?: string;
  decorative?: boolean;
}

export default function Icon({
  name,
  filled = false,
  className = "",
  decorative = true,
}: IconProps) {
  return (
    <span
      className={`material-symbols-outlined ${filled ? "filled" : ""} ${className}`}
      aria-hidden={decorative ? true : undefined}
    >
      {name}
    </span>
  );
}
