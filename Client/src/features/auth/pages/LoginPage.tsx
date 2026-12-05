import AuthLayout from "../../../components/layout/AuthLayout";
import LoginForm from "../components/LoginForm";
import LoginIllustration from "../components/LoginIllustration";
import { useAuth } from "../context/useAuth";
import { authService } from "../services/auth.service";
import { useNavigate } from "react-router-dom";
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  async function handleLogin(credentials: {
    email: string;
    password: string;
  }): Promise<string> {
    const response = await authService.login({
      identifier: credentials.email,
      password: credentials.password,
    });

    login(response.data.accessToken, response.data.user);

    navigate("/", { replace: true });

    return response.message;
  }
  async function handleGoogleLogin(idToken: string): Promise<void> {
    const response = await authService.googleLogin(idToken);

    login(response.data.accessToken, response.data.user);

    navigate("/", { replace: true });
  }
  return (
    <AuthLayout
      aside={<LoginIllustration />}
      navActionLabel="Create account"
      navActionTo="/register"
    >
      <LoginForm onLogin={handleLogin} onGoogleLogin={handleGoogleLogin} />
    </AuthLayout>
  );
}
