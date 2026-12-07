import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCookieConsent } from "../../../components/common/CookieConsent";
import Icon from "../../../components/ui/Icon";
import { authService } from "../../auth/services/auth.service";
import ProfileActionsCard from "../components/ProfileActionsCard";
import ProfileDialogs, {
  type ProfileDialogName,
} from "../components/ProfileDialogs";
import PersonalInformationCard from "../components/PersonalInformationCard";
import ProfileOverview from "../components/ProfileOverview";
import type { ProfileDetails } from "../types/profile.types";
import { mapAuthUserToProfile } from "../utils/profile.mapper";
import { useAuth } from "../../auth/context/useAuth";
import AuthenticatedNavbar from "../../../components/layout/AuthenticatedNavbar";
import ProfileImageUploadDialog from "../components/ProfileImageUploadDialog";
import { useProfileImage } from "../hooks/useProfileImage";
const emptyProfile: ProfileDetails = {
  name: "",
  email: "",
  phone: "",
  gender: "",
  date_of_birth: "",
  location: "",
  memberSince: "",
  bio: "",
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileDetails>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [dialog, setDialog] = useState<ProfileDialogName>(null);
  const [isProfileImageDialogOpen, setIsProfileImageDialogOpen] =
    useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const { logout } = useAuth();
  const {
    isSaving: isSavingProfileImage,
    error: profileImageError,
    upload: uploadProfileImage,
    remove: removeProfileImage,
  } = useProfileImage();
  const { openPreferences } = useCookieConsent();
  const [hasPassword, setHasPassword] = useState(false);
  const handleCloseDialog = useCallback(() => {
    setDialog(null);
    setSaveError("");
  }, []);

  async function handleSaveProfile(
    updates: Pick<
      ProfileDetails,
      "name" | "phone" | "gender" | "date_of_birth" | "location" | "bio"
    >,
  ) {
    setIsSaving(true);
    setSaveError("");

    try {
      const updatedUser = await authService.updateProfile({
        name: updates.name,
        ...(updates.phone ? { phone: updates.phone } : {}),
        ...(updates.gender ? { gender: updates.gender } : {}),
        ...(updates.date_of_birth
          ? { date_of_birth: updates.date_of_birth }
          : {}),
        location: updates.location,
        bio: updates.bio,
      });

      setProfile(mapAuthUserToProfile(updatedUser));
      setDialog(null);
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Unable to update your profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }

  }

  async function handleProfileImageUpload(file: File): Promise<boolean> {
    const updatedUser = await uploadProfileImage(file);
    if (!updatedUser) return false;
    setProfile(mapAuthUserToProfile(updatedUser));
    return true;
  }

  async function handleProfileImageRemove(): Promise<boolean> {
    const updatedUser = await removeProfileImage();
    if (!updatedUser) return false;
    setProfile(mapAuthUserToProfile(updatedUser));
    return true;
  }

  async function handleChangePassword(data: {
    current_password: string;
    new_password: string;
  }) {
    setIsChangingPassword(true);
    setPasswordError("");

    try {
      await authService.changePassword(data);

      setDialog(null);
      setPasswordError("");

      // The backend revokes all refresh tokens after a password change.
      await logout();
    } catch (error) {
      setPasswordError(
        error instanceof Error
          ? error.message
          : "Unable to change your password. Please try again.",
      );
    } finally {
      setIsChangingPassword(false);
    }
  }
  async function handleSetPassword(data: { new_password: string }) {
    setIsChangingPassword(true);
    setPasswordError("");

    try {
      await authService.setPassword(data);

      setDialog(null);
      setPasswordError("");

      // The backend revokes all refresh tokens after setting a password.
      await logout();
    } catch (error) {
      setPasswordError(
        error instanceof Error
          ? error.message
          : "Unable to set your password. Please try again.",
      );
    } finally {
      setIsChangingPassword(false);
    }
  }
  useEffect(() => {
    let isMounted = true;

    async function fetchProfile() {
      try {
        const response = await authService.getMe();

        if (isMounted) {
          setProfile(mapAuthUserToProfile(response.data.user));
          setHasPassword(response.data.user.has_password);
          setError(false);
        }
      } catch {
        if (isMounted) {
          setError(true);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void fetchProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <AuthenticatedNavbar />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <section className="space-y-1">
          <p className="text-sm font-semibold text-ocean">
            Your RideMate profile
          </p>
          <p className="text-sm text-ink-muted">
            Manage your personal information and account settings.
          </p>
        </section>

        {saveError && (
          <div
            role="alert"
            className="rounded-xl border border-error/20 bg-error/5 p-4 text-sm text-error"
          >
            {saveError}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-ink-muted">
            Loading your profile...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-border bg-surface p-10 text-center">
            <p className="text-sm text-error">Unable to load your profile.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-3 text-sm font-semibold text-ocean hover:underline"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <ProfileOverview
              profile={profile}
              onEdit={() => setDialog("edit")}
              onChangeAvatar={() => setIsProfileImageDialogOpen(true)}
            />

            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(19rem,0.65fr)]">
              <PersonalInformationCard
                profile={profile}
                onEdit={() => setDialog("edit")}
              />

              <aside>
                <ProfileActionsCard
                  hasPassword={hasPassword}
                  onEdit={() => setDialog("edit")}
                  onOpenPassword={() => setDialog("password")}
                  onOpenCookiePreferences={openPreferences}
                  onOpenDelete={() => setDialog("delete")}
                />
              </aside>
            </div>
          </>
        )}
      </main>

      <footer className="mt-8 bg-footer text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="text-footer-muted">
            © 2026 RideMate. Your journey, shared.
          </p>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-5 gap-y-2"
          >
            <Link to="/" className="text-footer-muted hover:text-white">
              Home
            </Link>
            <button
              type="button"
              onClick={openPreferences}
              className="inline-flex items-center gap-1 text-footer-muted hover:text-white"
            >
              <Icon name="cookie" className="text-base" />
              Cookie preferences
            </button>
          </nav>
        </div>
      </footer>

      {dialog && (
        <ProfileDialogs
          key={dialog}
          dialog={dialog}
          profile={profile}
          penalties={[]}
          isSaving={isSaving}
          hasPassword={hasPassword}
          onSetPassword={handleSetPassword}
          saveError={saveError}
          isChangingPassword={isChangingPassword}
          passwordError={passwordError}
          onClose={handleCloseDialog}
          onSave={handleSaveProfile}
          onChangePassword={handleChangePassword}
        />
      )}
      {isProfileImageDialogOpen && (
        <ProfileImageUploadDialog
          currentAvatarUrl={profile.avatarUrl}
          isSaving={isSavingProfileImage}
          error={profileImageError}
          onClose={() => setIsProfileImageDialogOpen(false)}
          onUpload={handleProfileImageUpload}
          onRemove={handleProfileImageRemove}
        />
      )}
    </div>
  );
}
