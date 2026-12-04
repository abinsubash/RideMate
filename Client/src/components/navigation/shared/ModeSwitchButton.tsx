import Icon from "../../ui/Icon";

interface ModeSwitchButtonProps {
  label: string;
  onSwitch: () => void;
  onNavigate?: () => void;
}

export default function ModeSwitchButton({
  label,
  onSwitch,
  onNavigate,
}: ModeSwitchButtonProps) {
  return (
    <button
      type="button"
      onClick={() => {
        onNavigate?.();
        onSwitch();
      }}
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-ocean/20 bg-brand-tint px-4 text-sm font-semibold text-ocean transition-colors hover:bg-ocean/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
    >
      <Icon name="swap_horiz" className="text-lg" />
      {label}
    </button>
  );
}
