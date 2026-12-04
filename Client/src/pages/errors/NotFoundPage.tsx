import NotFoundActions from "../../components/errors/NotFoundActions";
import NotFoundContent from "../../components/errors/NotFoundContent";
import NotFoundIllustration from "../../components/errors/NotFoundIllustration";
import NotFoundNavbar from "../../components/errors/NotFoundNavbar";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas font-sans text-ink">
      <NotFoundNavbar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-10 sm:px-6 lg:py-16">
        <div className="grid w-full items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="order-2 flex flex-col items-center lg:order-1 lg:items-start">
            <NotFoundContent />
            <NotFoundActions />
          </div>
          <div className="order-1 flex justify-center lg:order-2">
            <NotFoundIllustration />
          </div>
        </div>
      </main>
      <footer className="pb-8 text-center text-sm text-ink-muted">
        Your next journey starts with RideMate.
      </footer>
    </div>
  );
}
