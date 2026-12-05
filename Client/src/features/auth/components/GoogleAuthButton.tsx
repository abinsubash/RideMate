import { GoogleLogin } from "@react-oauth/google";

interface GoogleAuthButtonProps {
  onSuccess: (idToken: string) => Promise<void>;
  onError?: () => void;
}

function GoogleAuthButton({ onSuccess, onError }: GoogleAuthButtonProps) {
  return (
    <GoogleLogin
      onSuccess={async (credentialResponse) => {
        const idToken = credentialResponse.credential;

        if (!idToken) {
          onError?.();
          return;
        }

        await onSuccess(idToken);
      }}
      onError={() => {
        onError?.();
      }}
      text="continue_with"
      shape="rectangular"
      width="100%"
    />
  );
}

export default GoogleAuthButton;
