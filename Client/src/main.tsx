import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";

import { router } from "./app/router.js";
import { AppProviders } from "./app/providers.js";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./index.css";
import { AuthProvider } from "./features/auth/context/AuthProvider.js";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <AppProviders>
          <RouterProvider router={router} />
        </AppProviders>
      </AuthProvider>
    </GoogleOAuthProvider>
  </StrictMode>,
);
