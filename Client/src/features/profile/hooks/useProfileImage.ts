import { useState } from "react";
import { useAuth } from "../../auth/context/useAuth";
import type { AuthUser } from "../../auth/types/auth.types";
import { profileImageApi } from "../api/profileImage.api";

interface UseProfileImageResult {
  isSaving: boolean;
  error: string;
  upload: (file: File) => Promise<AuthUser | null>;
  remove: () => Promise<AuthUser | null>;
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function useProfileImage(): UseProfileImageResult {
  const { updateUser } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File): Promise<AuthUser | null> {
    setIsSaving(true);
    setError("");

    try {
      const user = await profileImageApi.upload(file);
      updateUser(user);
      return user;
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          "Unable to update your profile picture. Please try again.",
        ),
      );
      return null;
    } finally {
      setIsSaving(false);
    }
  }

  async function remove(): Promise<AuthUser | null> {
    setIsSaving(true);
    setError("");

    try {
      const user = await profileImageApi.remove();
      updateUser(user);
      return user;
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          "Unable to remove your profile picture. Please try again.",
        ),
      );
      return null;
    } finally {
      setIsSaving(false);
    }
  }

  return { isSaving, error, upload, remove };
}
