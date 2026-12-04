import AuthLayout from "../../../components/layout/AuthLayout";
import LoginForm from "../components/LoginForm";
import LoginIllustration from "../components/LoginIllustration";
import { useAuth } from "../context/useAuth";
import { authService } from "../services/auth.service";

export default function LoginPage() {
  const { login } = useAuth();

  async function handleLogin(credentials: {
    email: string;
    password: string;
  }): Promise<string> {
    const response = await authService.login({
      identifier: credentials.email,
      password: credentials.password,
    });

    login(response.data.accessToken, response.data.user);

    return response.message;
  }

  return (
    <AuthLayout
      aside={<LoginIllustration />}
      navActionLabel="Create account"
      navActionTo="/register"
    >
      <LoginForm onLogin={handleLogin} />
    </AuthLayout>
  );
}
