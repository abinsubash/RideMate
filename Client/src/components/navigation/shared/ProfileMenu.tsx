import { useId, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../ui/Icon";
import type { NavigationLink, NavigationUser } from "../types/navigation.types";
import useDismissableMenu from "./useDismissableMenu";

interface ProfileMenuProps {
  user: NavigationUser;
  menuLinks?: NavigationLink[];
  onLogout: () => void;
  mobile?: boolean;
  verificationLabel?: string;
  onNavigate?: () => void;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export default function ProfileMenu({
  user,
  menuLinks = [],
  onLogout,
  mobile = false,
  verificationLabel,
  onNavigate,
}: ProfileMenuProps) {
  const { isOpen, toggle, close, containerRef } = useDismissableMenu();
  const menuId = useId();

  if (mobile) {
    return (
      <section className="border-t border-border pt-4">
        <div className="flex items-center gap-3">
          <UserAvatar user={user} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {user.name}
            </p>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
            {verificationLabel && (
              <p className="mt-1 text-xs font-medium text-success">
                {verificationLabel}
              </p>
            )}
          </div>
        </div>
        {menuLinks.length > 0 && (
          <ul className="mt-3 flex flex-col gap-1">
            {menuLinks.map((link) => (
              <li key={`${link.to}-${link.label}`}>
                <Link
                  to={link.to}
                  onClick={onNavigate}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm text-ink-muted hover:bg-canvas hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            onLogout();
          }}
          className="mt-2 flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-semibold text-error hover:bg-error/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
        >
          <Icon name="logout" className="text-lg" />
          Log out
        </button>
      </section>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={`Profile menu for ${user.name}`}
        onClick={toggle}
        className="flex min-h-11 items-center gap-2 rounded-full px-2 py-1.5 transition-colors hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
      >
        <UserAvatar user={user} />
        <span className="hidden max-w-32 truncate text-sm font-semibold text-ink lg:block">
          {user.name}
        </span>
        <Icon name="keyboard_arrow_down" className="text-xl text-ink-muted" />
      </button>

      <section
        id={menuId}
        aria-label="Profile"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-xl border border-border bg-surface shadow-xl transition-[opacity,transform] duration-150 ${
          isOpen
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-1 opacity-0"
        }`}
      >
        <div className="flex items-center gap-3 border-b border-border p-4">
          <UserAvatar user={user} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {user.name}
            </p>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
            {verificationLabel && (
              <p className="mt-1 text-xs font-medium text-success">
                {verificationLabel}
              </p>
            )}
          </div>
        </div>
        {menuLinks.length > 0 && (
          <ul className="p-2">
            {menuLinks.map((link) => (
              <li key={`${link.to}-${link.label}`}>
                <Link
                  to={link.to}
                  onClick={close}
                  className="flex min-h-10 items-center rounded-lg px-3 text-sm text-ink-muted hover:bg-canvas hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="border-t border-border p-2">
          <button
            type="button"
            onClick={() => {
              close();
              onLogout();
            }}
            className="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-semibold text-error hover:bg-error/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
          >
            <Icon name="logout" className="text-lg" />
            Log out
          </button>
        </div>
      </section>
    </div>
  );
}

function UserAvatar({ user }: { user: NavigationUser }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(user.avatarUrl) && !imageFailed;

  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-tint text-xs font-bold text-ocean">
      {showImage ? (
        <img
          src={user.avatarUrl}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        getInitials(user.name)
      )}
    </span>
  );
}
