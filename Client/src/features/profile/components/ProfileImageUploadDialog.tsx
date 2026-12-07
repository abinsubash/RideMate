import { useEffect, useRef, useState, type ChangeEvent } from "react";
import Icon from "../../../components/ui/Icon";
import { profileImageFileSchema } from "../schemas/profileImage.schema";
import ProfileImageCropper from "./ProfileImageCropper";
import ProfileImagePreview from "./ProfileImagePreview";

type UploadStep = "select" | "crop" | "preview";

interface ProfileImageUploadDialogProps {
  currentAvatarUrl?: string;
  isSaving: boolean;
  error: string;
  onClose: () => void;
  onUpload: (file: File) => Promise<boolean>;
  onRemove: () => Promise<boolean>;
}

export default function ProfileImageUploadDialog({
  currentAvatarUrl,
  isSaving,
  error,
  onClose,
  onUpload,
  onRemove,
}: ProfileImageUploadDialogProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [step, setStep] = useState<UploadStep>("select");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [croppedFile, setCroppedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [validationError, setValidationError] = useState("");
  const [confirmRemoval, setConfirmRemoval] = useState(false);

  useEffect(() => {
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSaving, onClose]);

  useEffect(
    () => () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    },
    [],
  );

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    const validation = profileImageFileSchema.safeParse(file);
    if (!validation.success) {
      setValidationError(
        validation.error.issues[0]?.message ?? "Choose a JPG or PNG image.",
      );
      return;
    }

    setValidationError("");
    setSelectedFile(file);
    setStep("crop");
  }

  function handleCropped(file: File) {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    previewUrlRef.current = url;
    setPreviewUrl(url);
    setCroppedFile(file);
    setStep("preview");
  }

  function chooseAnother() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreviewUrl("");
    setSelectedFile(null);
    setCroppedFile(null);
    setStep("select");
    setValidationError("");
    fileInputRef.current?.click();
  }

  async function handleSave() {
    if (croppedFile && (await onUpload(croppedFile))) onClose();
  }

  async function handleRemove() {
    if (await onRemove()) onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-image-dialog-title"
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl border border-border bg-surface p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6"
      >
        <header className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2
              id="profile-image-dialog-title"
              className="text-xl font-semibold text-ink"
            >
              Change profile picture
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Choose a JPG or PNG image up to 5 MB.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={isSaving}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean disabled:opacity-50"
          >
            <Icon name="close" />
          </button>
        </header>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png"
          aria-label="Choose a JPG or PNG profile picture"
          onChange={handleFileChange}
          tabIndex={-1}
          className="sr-only"
        />

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-error/5 p-3 text-sm text-error"
          >
            {error}
          </p>
        )}
        {validationError && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-error/5 p-3 text-sm text-error"
          >
            {validationError}
          </p>
        )}

        {step === "select" && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-11 rounded-lg bg-brand-tint px-4 text-sm font-semibold text-brand hover:bg-brand-tint/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
            >
              Choose image
            </button>
            <p className="text-xs leading-5 text-ink-muted">
              Your image is cropped to a square profile picture. It will be
              visible to people who can see your RideMate profile.
            </p>
          </div>
        )}

        {step === "crop" && selectedFile && (
          <ProfileImageCropper
            key={`${selectedFile.name}:${selectedFile.size}:${selectedFile.lastModified}`}
            file={selectedFile}
            onComplete={handleCropped}
            onCancel={chooseAnother}
          />
        )}

        {step === "preview" && previewUrl && (
          <ProfileImagePreview
            imageUrl={previewUrl}
            isSaving={isSaving}
            onChooseAnother={chooseAnother}
            onSave={() => void handleSave()}
          />
        )}

        {currentAvatarUrl && (
          <div className="mt-5 border-t border-border pt-4">
            {confirmRemoval ? (
              <div className="space-y-3">
                <p className="text-sm text-ink">
                  Remove your current profile picture?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmRemoval(false)}
                    disabled={isSaving}
                    className="min-h-10 rounded-lg border border-border px-3 text-sm font-semibold text-ink hover:bg-canvas disabled:opacity-50"
                  >
                    Keep picture
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleRemove()}
                    disabled={isSaving}
                    className="min-h-10 rounded-lg bg-error px-3 text-sm font-semibold text-white hover:bg-error/90 disabled:opacity-50"
                  >
                    {isSaving ? "Removing..." : "Remove picture"}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmRemoval(true)}
                disabled={isSaving}
                className="text-sm font-semibold text-error underline underline-offset-2 disabled:opacity-50"
              >
                Remove current picture
              </button>
            )}
          </div>
        )}

        {step === "select" && (
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="min-h-11 rounded-lg border border-border px-4 text-sm font-semibold text-ink hover:bg-canvas disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
