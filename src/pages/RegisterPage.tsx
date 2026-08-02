import { AuthLayout } from '../components/layout/AuthLayout';
import { RegisterForm } from '../components/auth/RegisterForm';

export function RegisterPage() {
  return (
    <AuthLayout title="Create your account" subtitle="Start sending and tracking invitations">
      <RegisterForm />
    </AuthLayout>
  );
}
