import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Access token storage (in memory)
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

// Automatically attach access token to requests
apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});
// Normalize API errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const responseData = error.response?.data as
        { message?: unknown } | undefined;

      const message =
        typeof responseData?.message === "string"
          ? responseData.message
          : error.response
            ? "Something went wrong. Please try again."
            : "Unable to connect to the server. Please check your connection.";

      return Promise.reject(new Error(message));
    }

    return Promise.reject(error);
  },
);
export default apiClient;
