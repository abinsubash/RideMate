import type { AuthUser } from "../../auth/types/auth.types";
import type { ProfileDetails } from "../types/profile.types";

export function mapAuthUserToProfile(user: AuthUser): ProfileDetails {
  return {
    name: user.name,
    email: user.email,
    phone: user.phone ?? "",
    gender: user.gender,
    date_of_birth: user.date_of_birth
      ? new Date(user.date_of_birth).toISOString().split("T")[0]
      : "",
    location: user.location ?? "",
    memberSince: user.created_at
      ? new Date(user.created_at).toLocaleDateString("en-IN", {
          month: "long",
          year: "numeric",
        })
      : "",
    bio: user.bio ?? "",
    avatarUrl: user.avatar_url ?? "",
  };
}
