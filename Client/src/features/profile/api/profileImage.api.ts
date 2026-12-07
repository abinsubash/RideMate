import apiClient from "../../../api/client";
import type { AuthUser } from "../../auth/types/auth.types";

interface ProfileImageResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
}

export const profileImageApi = {
  upload: async (file: File): Promise<AuthUser> => {
    const formData = new FormData();
    formData.append("profile_image", file);

    const response = await apiClient.post<ProfileImageResponse>(
      "/users/me/profile-image",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );

    if (!response.data.success) {
      throw new Error(response.data.message || "Unable to update profile image.");
    }

    return response.data.data.user;
  },

  remove: async (): Promise<AuthUser> => {
    const response = await apiClient.delete<ProfileImageResponse>(
      "/users/me/profile-image",
    );

    if (!response.data.success) {
      throw new Error(response.data.message || "Unable to remove profile image.");
    }

    return response.data.data.user;
  },
};
