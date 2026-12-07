interface ProfileImagePreviewProps {
  imageUrl: string;
  isSaving: boolean;
  onChooseAnother: () => void;
  onSave: () => void;
}

export default function ProfileImagePreview({
  imageUrl,
  isSaving,
  onChooseAnother,
  onSave,
}: ProfileImagePreviewProps) {
  return (
    <div className="space-y-5 text-center">
      <p className="text-sm leading-6 text-ink-muted">
        Preview your cropped profile picture before saving.
      </p>
      <img
        src={imageUrl}
        alt="Preview of your new profile picture"
        className="mx-auto h-40 w-40 rounded-full border-4 border-surface object-cover shadow-md"
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={onChooseAnother}
          disabled={isSaving}
          className="min-h-11 rounded-lg border border-border px-4 text-sm font-semibold text-ink hover:bg-canvas disabled:opacity-50"
        >
          Choose another image
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="min-h-11 rounded-lg bg-ocean px-4 text-sm font-semibold text-primary-foreground hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save picture"}
        </button>
      </div>
    </div>
  );
}
