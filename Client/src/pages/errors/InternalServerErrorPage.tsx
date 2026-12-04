import InternalServerErrorActions from "../../components/errors/InternalServerErrorActions";
import InternalServerErrorContent from "../../components/errors/InternalServerErrorContent";
import InternalServerErrorIllustration from "../../components/errors/InternalServerErrorIllustration";
import NotFoundNavbar from "../../components/errors/NotFoundNavbar";

interface InternalServerErrorPageProps {
  onRetry?: () => void;
}

const reloadPage = () => window.location.reload();

export default function InternalServerErrorPage({
  onRetry = reloadPage,
}: InternalServerErrorPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas font-sans text-ink">
      <NotFoundNavbar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-10 sm:px-6 lg:py-16">
        <div className="grid w-full items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="order-2 flex flex-col items-center lg:order-1 lg:items-start">
            <InternalServerErrorContent />
            <InternalServerErrorActions onRetry={onRetry} />
          </div>
          <div className="order-1 flex justify-center lg:order-2">
            <InternalServerErrorIllustration />
          </div>
        </div>
      </main>
    </div>
  );
}
