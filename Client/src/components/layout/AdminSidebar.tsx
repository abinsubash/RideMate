import { Link, NavLink } from "react-router-dom";
import Icon from "../ui/Icon";

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
}

const unavailableSections = [
  { label: "Rides", icon: "route" },
  { label: "Transactions", icon: "receipt_long" },
  { label: "Commissions", icon: "account_balance_wallet" },
  { label: "Penalties", icon: "gavel" },
  { label: "Settings", icon: "settings" },
];

export default function AdminSidebar({
  isOpen,
  onClose,
  onLogout,
  isLoggingOut,
}: AdminSidebarProps) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#0B1F33]/45 md:hidden"
        />
      )}
      <aside
        aria-label="Admin sidebar navigation"
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 shrink-0 flex-col border-r border-[#E2E8F0] bg-white transition-transform md:sticky md:top-0 md:z-20 md:flex md:w-64 md:translate-x-0 dark:border-[#223250] dark:bg-[#111C2E] ${
          isOpen ? "translate-x-0" : "hidden md:flex"
        }`}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin navigation"
            className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-lg text-[#5B6B7C] hover:bg-[#F7FAFC] md:hidden dark:text-[#9FB0C3] dark:hover:bg-[#162338]"
          >
            <Icon name="close" className="text-xl" />
          </button>
          <Link
            to="/admin/dashboard"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-2 py-2"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#0F9D8A] text-white">
              <Icon name="directions_car" className="text-2xl" />
            </span>
            <span>
              <span className="block text-base font-bold leading-tight text-[#0B1F33] dark:text-[#E6EDF5]">
                RideMate
              </span>
              <span className="text-xs font-medium text-[#006B5D] dark:text-[#2DD4BF]">
                Admin console
              </span>
            </span>
          </Link>

          <nav aria-label="Admin sections" className="space-y-1">
            <NavLink
              to="/admin/dashboard"
              onClick={onClose}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-[#E6F4EF] text-[#006B5D] dark:bg-[#13353A] dark:text-[#2DD4BF]"
                    : "text-[#5B6B7C] hover:bg-[#F7FAFC] hover:text-[#0B1F33] dark:text-[#9FB0C3] dark:hover:bg-[#162338] dark:hover:text-[#E6EDF5]"
                }`
              }
            >
              <Icon name="dashboard" className="text-xl" />
              Dashboard
            </NavLink>

            <p className="px-3 pb-1 pt-5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#8291A0]">
              Verification
            </p>
            {[
              {
                label: "User management",
                icon: "group",
                to: "/admin/users",
              },
              {
                label: "Driver verification",
                icon: "verified_user",
                to: "/admin/drivers",
              },
              {
                label: "Vehicle verification",
                icon: "directions_car",
                to: "/admin/vehicles",
              },
            ].map((section) => (
              <NavLink
                key={section.to}
                to={section.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-[#E6F4EF] text-[#006B5D] dark:bg-[#13353A] dark:text-[#2DD4BF]"
                      : "text-[#5B6B7C] hover:bg-[#F7FAFC] hover:text-[#0B1F33] dark:text-[#9FB0C3] dark:hover:bg-[#162338] dark:hover:text-[#E6EDF5]"
                  }`
                }
              >
                <Icon name={section.icon} className="text-xl" />
                {section.label}
              </NavLink>
            ))}

            <p className="px-3 pb-1 pt-5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#8291A0]">
              Platform
            </p>
            {unavailableSections.map((section) => (
              <div
                key={section.label}
                aria-disabled="true"
                title={`${section.label} page is coming soon`}
                className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 text-sm text-[#8291A0] dark:text-[#70849A]"
              >
                <span className="flex items-center gap-3">
                  <Icon name={section.icon} className="text-xl" />
                  {section.label}
                </span>
                <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-semibold dark:bg-[#162338]">
                  Soon
                </span>
              </div>
            ))}
          </nav>
        </div>

        <div className="border-t border-[#E2E8F0] p-4 dark:border-[#223250]">
          <button
            type="button"
            onClick={onLogout}
            disabled={isLoggingOut}
            className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold text-[#5B6B7C] hover:bg-[#F7FAFC] hover:text-[#0B1F33] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F9D8A] disabled:opacity-60 dark:text-[#9FB0C3] dark:hover:bg-[#162338] dark:hover:text-[#E6EDF5]"
          >
            <Icon
              name={isLoggingOut ? "progress_activity" : "logout"}
              className={`text-xl ${isLoggingOut ? "animate-spin" : ""}`}
            />
            {isLoggingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>
    </>
  );
}
