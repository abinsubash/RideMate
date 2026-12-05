/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Icon from "../ui/Icon";

type ConsentChoice = "accept_all" | "reject_optional" | "custom";

interface CookieCategories {
  essential: true;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

interface SavedConsent {
  choice: ConsentChoice;
  categories: CookieCategories;
  timestamp: string;
}

interface CookieConsentContextValue {
  openPreferences: () => void;
}

interface CookieConsentProviderProps {
  children: ReactNode;
}

const STORAGE_KEY = "ridemate_cookie_consent";
const EMPTY_CATEGORIES: CookieCategories = {
  essential: true,
  functional: false,
  analytics: false,
  marketing: false,
};

const CookieConsentContext = createContext<CookieConsentContextValue | null>(
  null,
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseSavedConsent(value: string): SavedConsent | null {
  const parsed: unknown = JSON.parse(value);
  if (!isRecord(parsed) || !isRecord(parsed.categories)) return null;
  if (
    !["accept_all", "reject_optional", "custom"].includes(String(parsed.choice))
  )
    return null;
  if (
    typeof parsed.categories.functional !== "boolean" ||
    typeof parsed.categories.analytics !== "boolean" ||
    typeof parsed.categories.marketing !== "boolean"
  )
    return null;

  return {
    choice: parsed.choice as ConsentChoice,
    categories: {
      essential: true,
      functional: parsed.categories.functional,
      analytics: parsed.categories.analytics,
      marketing: parsed.categories.marketing,
    },
    timestamp: typeof parsed.timestamp === "string" ? parsed.timestamp : "",
  };
}

function getInitialConsent(): { consent: SavedConsent | null; error: string } {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return { consent: stored ? parseSavedConsent(stored) : null, error: "" };
  } catch {
    return {
      consent: null,
      error:
        "Saved cookie preferences could not be read. Optional categories remain off until you save your choice.",
    };
  }
}

export function useCookieConsent() {
  const context = useContext(CookieConsentContext);
  if (!context)
    throw new Error(
      "useCookieConsent must be used within CookieConsentProvider.",
    );
  return context;
}

export function CookieConsentProvider({
  children,
}: CookieConsentProviderProps) {
  const [initialConsent] = useState(getInitialConsent);
  const [savedConsent, setSavedConsent] = useState<SavedConsent | null>(
    initialConsent.consent,
  );
  const [draft, setDraft] = useState<CookieCategories>(
    initialConsent.consent?.categories ?? EMPTY_CATEGORIES,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadError] = useState(initialConsent.error);
  const [saveError, setSaveError] = useState("");
  const [toast, setToast] = useState("");
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isModalOpen) return undefined;
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsModalOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 4000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  function openPreferences() {
    setDraft(savedConsent?.categories ?? EMPTY_CATEGORIES);
    setSaveError("");
    setIsModalOpen(true);
  }

  function saveConsent(
    choice: ConsentChoice,
    categories: CookieCategories,
  ): boolean {
    const value: SavedConsent = {
      choice,
      categories: { ...categories, essential: true },
      timestamp: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      setSaveError(
        "Unable to save your preferences. Your selections are preserved; please try again.",
      );
      return false;
    }
    setSavedConsent(value);
    setDraft(value.categories);
    setSaveError("");
    setIsModalOpen(false);
    setToast(
      choice === "accept_all"
        ? "All cookie preferences saved."
        : choice === "reject_optional"
          ? "Optional cookies rejected. Essential cookies remain active."
          : "Cookie preferences saved.",
    );
    return true;
  }

  function chooseAll() {
    const categories: CookieCategories = {
      essential: true,
      functional: true,
      analytics: true,
      marketing: true,
    };
    setDraft(categories);
    if (!saveConsent("accept_all", categories)) setIsModalOpen(true);
  }

  function rejectOptional() {
    setDraft(EMPTY_CATEGORIES);
    if (!saveConsent("reject_optional", EMPTY_CATEGORIES)) setIsModalOpen(true);
  }

  const hasConsent = savedConsent !== null;

  return (
    <CookieConsentContext.Provider value={{ openPreferences }}>
      {children}

      {!hasConsent && (
        <section
          aria-label="Cookie consent"
          className="fixed inset-x-3 bottom-3 z-[60] sm:inset-x-4 sm:bottom-4"
        >
          <div className="mx-auto flex max-w-5xl flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-xl sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span
                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-ocean"
                aria-hidden="true"
              >
                <Icon name="cookie" className="text-xl" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  We value your privacy
                </h2>
                <p className="mt-1 text-xs leading-5 text-ink-muted">
                  RideMate uses essential cookies for core functionality.
                  Optional preferences are only saved when you choose them.
                </p>
                {loadError && (
                  <p role="alert" className="mt-2 text-xs text-error">
                    {loadError}
                  </p>
                )}
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={openPreferences}
                className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-ocean hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
              >
                Manage preferences
              </button>
              <button
                type="button"
                onClick={rejectOptional}
                className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-ink hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
              >
                Reject optional
              </button>
              <button
                type="button"
                onClick={chooseAll}
                className="rounded-full bg-ocean px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
              >
                Accept all
              </button>
            </div>
          </div>
        </section>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-ocean-deep/60 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsModalOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-title"
            className="my-auto flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border bg-raised shadow-2xl"
          >
            <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-ocean"
                  aria-hidden="true"
                >
                  <Icon name="tune" className="text-xl" />
                </span>
                <h2
                  id="cookie-title"
                  className="truncate text-lg font-semibold text-ink"
                >
                  Manage cookie preferences
                </h2>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close cookie preferences"
                className="rounded p-1.5 text-ink-muted hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
              >
                <Icon name="close" className="text-xl" />
              </button>
            </header>

            <div className="flex flex-col gap-3 overflow-y-auto p-5">
              <p className="text-sm leading-6 text-ink-muted">
                Essential cookies are always active. Optional categories remain
                off unless you enable and save them.
              </p>
              {saveError && (
                <p
                  role="alert"
                  className="rounded-lg border border-error/30 bg-error/5 p-3 text-sm text-error"
                >
                  {saveError}
                </p>
              )}
              <div className="flex items-start justify-between gap-3 rounded-xl border border-border bg-canvas p-4">
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Essential cookies
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-ink-muted">
                    Required for core functionality and security.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-ocean">
                  Always active
                </span>
              </div>

              {(
                [
                  {
                    key: "functional",
                    title: "Functional cookies",
                    description: "Remember preferences and settings.",
                  },
                  {
                    key: "analytics",
                    title: "Analytics cookies",
                    description:
                      "Help understand usage and improve the platform.",
                  },
                  {
                    key: "marketing",
                    title: "Marketing cookies",
                    description:
                      "Support relevant promotional content where applicable.",
                  },
                ] as const
              ).map((category) => (
                <div
                  key={category.key}
                  className="flex items-center justify-between gap-4 rounded-xl border border-border p-4"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-ink">
                      {category.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-ink-muted">
                      {category.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draft[category.key]}
                    aria-label={`${category.title} ${draft[category.key] ? "on" : "off"}`}
                    onClick={() =>
                      setDraft((current) => ({
                        ...current,
                        [category.key]: !current[category.key],
                      }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean ${draft[category.key] ? "bg-ocean" : "bg-border"}`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${draft[category.key] ? "translate-x-5" : "translate-x-0.5"}`}
                    />
                  </button>
                </div>
              ))}
            </div>

            <footer className="flex flex-wrap justify-end gap-2 border-t border-border bg-canvas/70 px-5 py-4">
              <button
                type="button"
                onClick={rejectOptional}
                className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-canvas"
              >
                Reject optional
              </button>
              <button
                type="button"
                onClick={chooseAll}
                className="rounded-full border border-ocean px-4 py-2 text-xs font-semibold text-ocean hover:bg-brand-tint"
              >
                Accept all
              </button>
              <button
                type="button"
                onClick={() => saveConsent("custom", draft)}
                className="rounded-full bg-ocean px-5 py-2 text-xs font-semibold text-primary-foreground hover:bg-brand-dark"
              >
                Save preferences
              </button>
            </footer>
          </section>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 z-[80] flex items-center justify-between gap-3 rounded-xl border border-success/30 bg-surface px-4 py-3 text-sm text-ink shadow-lg sm:left-auto sm:max-w-sm"
        >
          <span className="flex items-center gap-2">
            <Icon name="check_circle" className="text-success" />
            {toast}
          </span>
          <button
            type="button"
            onClick={() => setToast("")}
            aria-label="Dismiss confirmation"
            className="rounded p-1 text-ink-muted hover:bg-canvas"
          >
            <Icon name="close" className="text-lg" />
          </button>
        </div>
      )}
    </CookieConsentContext.Provider>
  );
}
