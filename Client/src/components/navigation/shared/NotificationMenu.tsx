import { useId } from "react";
import Icon from "../../ui/Icon";
import type { NavigationNotification } from "../types/navigation.types";
import useDismissableMenu from "./useDismissableMenu";

interface NotificationMenuProps {
  notifications?: NavigationNotification[];
}

function getRelativeTime(timestamp: string): string | null {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;

  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const absoluteSeconds = Math.abs(seconds);
  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

  if (absoluteSeconds < 60) return formatter.format(seconds, "second");
  if (absoluteSeconds < 3600)
    return formatter.format(Math.round(seconds / 60), "minute");
  if (absoluteSeconds < 86400)
    return formatter.format(Math.round(seconds / 3600), "hour");
  return formatter.format(Math.round(seconds / 86400), "day");
}

export default function NotificationMenu({
  notifications = [],
}: NotificationMenuProps) {
  const { isOpen, toggle, containerRef } = useDismissableMenu();
  const menuId = useId();
  const unreadCount = notifications.filter(
    (notification) => !notification.isRead,
  ).length;
  const countLabel = unreadCount > 99 ? "99+" : String(unreadCount);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={toggle}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
      >
        <Icon name="notifications" className="text-[22px]" />
        {unreadCount > 0 && (
          <span className="absolute right-0.5 top-0.5 min-w-4 rounded-full bg-error px-1 text-[10px] font-bold leading-4 text-white">
            {countLabel}
          </span>
        )}
      </button>

      <section
        id={menuId}
        aria-label="Notifications"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-surface shadow-xl transition-[opacity,transform] duration-150 ${
          isOpen
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-1 opacity-0"
        }`}
      >
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold text-ink">Notifications</h2>
        </div>
        {notifications.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-ink-muted">
            You&apos;re all caught up. New notifications will appear here.
          </p>
        ) : (
          <ul className="max-h-96 overflow-y-auto">
            {notifications.map((notification) => {
              const relativeTime = notification.createdAt
                ? getRelativeTime(notification.createdAt)
                : null;
              return (
                <li
                  key={notification.id}
                  className={`border-b border-border px-4 py-3 last:border-b-0 ${
                    notification.isRead ? "bg-surface" : "bg-brand-tint/60"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {!notification.isRead && (
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ocean"
                        aria-label="Unread"
                      />
                    )}
                    <div className={notification.isRead ? "pl-5" : "min-w-0"}>
                      <p className="text-sm font-semibold text-ink">
                        {notification.title}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-ink-muted">
                        {notification.message}
                      </p>
                      {relativeTime && (
                        <p className="mt-2 text-[11px] text-ink-muted">
                          {relativeTime}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
