import axios from "axios";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getValidationErrorMessage(errors: unknown): string | undefined {
  if (!Array.isArray(errors)) return undefined;

  const messages = errors
    .map((error: unknown) => {
      if (!isRecord(error)) return "";
      if (
        typeof error.path !== "string" ||
        typeof error.message !== "string"
      ) {
        return "";
      }
      return error.message;
    })
    .filter(Boolean);

  return messages.length > 0 ? messages.join(", ") : undefined;
}

function removeRequestBodyPath(message: string): string {
  return message.replace(/(^|,\s*)body\.[\w.[\]]+:\s*/g, "$1");
}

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
      const responseData = error.response?.data;
      const validationMessage = isRecord(responseData)
        ? getValidationErrorMessage(responseData.errors)
        : undefined;
      const serverMessage =
        isRecord(responseData) && typeof responseData.message === "string"
          ? removeRequestBodyPath(responseData.message)
          : undefined;

      const message =
        validationMessage ??
        serverMessage ??
        (error.response
          ? "Something went wrong. Please try again."
          : "Unable to connect to the server. Please check your connection.");

      return Promise.reject(new Error(message));
    }

    return Promise.reject(error);
  },
);
export default apiClient;
