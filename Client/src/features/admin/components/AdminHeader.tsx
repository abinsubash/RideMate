import { useState } from "react";
import type { AuthUser } from "../../auth/types/auth.types";
import ThemeToggleButton from "../../../components/theme/ThemeToggleButton";
import Icon from "../../../components/ui/Icon";

interface AdminHeaderProps {
  user: AuthUser;
  onOpenNavigation: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
}

export default function AdminHeader({
  user,
  onOpenNavigation,
  onLogout,
  isLoggingOut,
}: AdminHeaderProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex min-h-18 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8 dark:border-[#223250] dark:bg-[#111C2E]/95">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenNavigation}
          aria-label="Open admin navigation"
          className="flex size-10 shrink-0 items-center justify-center rounded-lg text-[#0B1F33] hover:bg-[#F7FAFC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F9D8A] md:hidden dark:text-[#E6EDF5] dark:hover:bg-[#162338]"
        >
          <Icon name="menu" className="text-2xl" />
        </button>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-[#5B6B7C] dark:text-[#9FB0C3]">
            RideMate administration
          </p>
          <p className="truncate text-sm font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
            Admin dashboard
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <ThemeToggleButton />
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-[#E6F4EF] text-sm font-bold text-[#006B5D] dark:bg-[#13353A] dark:text-[#2DD4BF]">
            {user.avatar_url && !avatarFailed ? (
              <img
                src={user.avatar_url}
                alt=""
                className="size-full object-cover"
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              user.name.charAt(0).toUpperCase()
            )}
          </span>
          <span className="hidden max-w-40 sm:block">
            <span className="block truncate text-sm font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
              {user.name}
            </span>
            <span className="block text-xs text-[#5B6B7C] dark:text-[#9FB0C3]">
              Administrator
            </span>
          </span>
        </div>
        <button
          type="button"
          onClick={onLogout}
          disabled={isLoggingOut}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#E2E8F0] px-3 text-sm font-semibold text-[#0B1F33] hover:bg-[#F7FAFC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F9D8A] disabled:opacity-60 dark:border-[#223250] dark:text-[#E6EDF5] dark:hover:bg-[#162338]"
        >
          <Icon
            name={isLoggingOut ? "progress_activity" : "logout"}
            className={isLoggingOut ? "animate-spin" : ""}
          />
          <span className="hidden sm:inline">
            {isLoggingOut ? "Signing out..." : "Sign out"}
          </span>
        </button>
      </div>
    </header>
  );
}
