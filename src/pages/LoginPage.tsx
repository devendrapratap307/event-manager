import { AuthLayout } from '../components/layout/AuthLayout';
import { LoginForm } from '../components/auth/LoginForm';

export function LoginPage() {
  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to see who's invited you">
      <LoginForm />
    </AuthLayout>
  );
}
