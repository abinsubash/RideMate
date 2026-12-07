import { useEffect, useRef, useState } from "react";

interface ProfileImageCropperProps {
  file: File;
  onComplete: (croppedFile: File) => void;
  onCancel: () => void;
}

interface CropPosition {
  x: number;
  y: number;
}

interface DragStart extends CropPosition {
  pointerX: number;
  pointerY: number;
}

const CROP_SIZE = 256;
const OUTPUT_SIZE = 512;
const MAX_IMAGE_PIXELS = 40_000_000;

function clampOffset(offset: number, imageSize: number): number {
  return Math.min(0, Math.max(CROP_SIZE - imageSize, offset));
}

export default function ProfileImageCropper({
  file,
  onComplete,
  onCancel,
}: ProfileImageCropperProps) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState<CropPosition>({ x: 0, y: 0 });
  const [error, setError] = useState("");
  const [isCropping, setIsCropping] = useState(false);
  const dragStart = useRef<DragStart | null>(null);

  useEffect(() => {
    const source = URL.createObjectURL(file);
    const nextImage = new Image();
    let active = true;

    nextImage.onload = () => {
      if (!active) return;
      if (nextImage.naturalWidth * nextImage.naturalHeight > MAX_IMAGE_PIXELS) {
        setError("This image has too many pixels to crop safely.");
        return;
      }

      const scale = Math.max(
        CROP_SIZE / nextImage.naturalWidth,
        CROP_SIZE / nextImage.naturalHeight,
      );
      setPosition({
        x: (CROP_SIZE - nextImage.naturalWidth * scale) / 2,
        y: (CROP_SIZE - nextImage.naturalHeight * scale) / 2,
      });
      setImage(nextImage);
    };
    nextImage.onerror = () => {
      if (active) setError("This image could not be opened.");
    };
    nextImage.src = source;

    return () => {
      active = false;
      nextImage.onload = null;
      nextImage.onerror = null;
      URL.revokeObjectURL(source);
    };
  }, [file]);

  const scale = image
    ? Math.max(CROP_SIZE / image.naturalWidth, CROP_SIZE / image.naturalHeight) *
      zoom
    : 1;
  const imageWidth = image ? image.naturalWidth * scale : CROP_SIZE;
  const imageHeight = image ? image.naturalHeight * scale : CROP_SIZE;

  function handleZoomChange(value: number) {
    if (image) {
      const nextScale =
        Math.max(CROP_SIZE / image.naturalWidth, CROP_SIZE / image.naturalHeight) *
        value;
      setPosition((current) => ({
        x: clampOffset(current.x, image.naturalWidth * nextScale),
        y: clampOffset(current.y, image.naturalHeight * nextScale),
      }));
    }
    setZoom(value);
  }

  function handlePointerDown(
    event: React.PointerEvent<HTMLDivElement>,
  ): void {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      x: position.x,
      y: position.y,
    };
  }

  function handlePointerMove(
    event: React.PointerEvent<HTMLDivElement>,
  ): void {
    const start = dragStart.current;
    if (!start) return;
    setPosition({
      x: clampOffset(start.x + event.clientX - start.pointerX, imageWidth),
      y: clampOffset(start.y + event.clientY - start.pointerY, imageHeight),
    });
  }

  function moveWithKeyboard(key: string) {
    const movement = key === "ArrowLeft" || key === "ArrowUp" ? -10 : 10;
    setPosition((current) => {
      if (key === "ArrowLeft" || key === "ArrowRight") {
        return { ...current, x: clampOffset(current.x + movement, imageWidth) };
      }
      return { ...current, y: clampOffset(current.y + movement, imageHeight) };
    });
  }

  async function handleCrop() {
    if (!image) return;
    setIsCropping(true);
    setError("");

    try {
      const canvas = window.document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Unable to prepare the cropped image.");

      const sourceWidth = CROP_SIZE / scale;
      const sourceX = -position.x / scale;
      const sourceY = -position.y / scale;
      context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceWidth,
        sourceWidth,
        0,
        0,
        OUTPUT_SIZE,
        OUTPUT_SIZE,
      );

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) =>
            result
              ? resolve(result)
              : reject(new Error("Unable to create the cropped image.")),
          "image/jpeg",
          0.9,
        );
      });
      onComplete(new File([blob], "profile-picture.jpg", { type: "image/jpeg" }));
    } catch (cropError) {
      setError(
        cropError instanceof Error
          ? cropError.message
          : "Unable to crop this image. Please try another file.",
      );
    } finally {
      setIsCropping(false);
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-sm leading-6 text-ink-muted">
        Drag the image to reposition it. Use the zoom control to frame your
        picture inside the circle.
      </p>

      <div className="flex justify-center">
        <div
          role="group"
          aria-label="Profile picture crop area. Use arrow keys to reposition."
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={() => {
            dragStart.current = null;
          }}
          onPointerCancel={() => {
            dragStart.current = null;
          }}
          onKeyDown={(event) => {
            if (event.key.startsWith("Arrow")) {
              event.preventDefault();
              moveWithKeyboard(event.key);
            }
          }}
          className="relative h-64 w-64 touch-none cursor-grab overflow-hidden rounded-full bg-canvas ring-2 ring-brand active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          {image ? (
            <img
              src={image.src}
              alt="Profile picture crop preview"
              draggable={false}
              className="pointer-events-none absolute max-w-none select-none"
              style={{
                left: position.x,
                top: position.y,
                width: imageWidth,
                height: imageHeight,
              }}
            />
          ) : !error ? (
            <span className="absolute inset-0 flex items-center justify-center text-sm text-ink-muted">
              Loading image…
            </span>
          ) : null}
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}

      <label className="block text-sm font-medium text-ink">
        Zoom
        <input
          type="range"
          min="1"
          max="3"
          step="0.01"
          value={zoom}
          onChange={(event) => handleZoomChange(Number(event.target.value))}
          className="mt-2 block w-full accent-brand"
        />
      </label>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isCropping}
          className="min-h-11 rounded-lg border border-border px-4 text-sm font-semibold text-ink hover:bg-canvas disabled:opacity-50"
        >
          Choose another image
        </button>
        <button
          type="button"
          onClick={() => void handleCrop()}
          disabled={!image || isCropping}
          className="min-h-11 rounded-lg bg-ocean px-4 text-sm font-semibold text-primary-foreground hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isCropping ? "Preparing preview..." : "Crop image"}
        </button>
      </div>
    </div>
  );
}
