import { Button } from "../ui/Button";
import Icon from "../ui/Icon";
import { useTheme } from "./ThemeProvider";

export default function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-lg"
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      aria-pressed={isDark}
      title={`Switch to ${isDark ? "light" : "dark"} theme`}
      onClick={toggleTheme}
      className="shrink-0 rounded-full text-ink-muted hover:text-ink"
    >
      <Icon name={isDark ? "light_mode" : "dark_mode"} className="text-xl" />
    </Button>
  );
}
