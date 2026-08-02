import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Alert } from '../common/Alert';
import { useAuth } from '../../hooks/useAuth';
import { DEMO_ACCOUNTS } from '../../api/mockDb';

export function LoginForm() {
  const { login, error, clearError } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch {
      // error surfaced via context state
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    clearError();
    setEmail(demoEmail);
    setPassword('password123');
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && <Alert message={error} />}
      <Input
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        autoComplete="email"
        required
      />
      <Input
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••"
        autoComplete="current-password"
        required
      />
      <Button type="submit" isLoading={isSubmitting} className="mt-2 w-full">
        Sign in
      </Button>

      <div className="mt-1 rounded-sm border border-dashed border-[var(--color-line)] p-3">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--color-ink-faint)]">
          Try a demo account
        </p>
        <div className="flex flex-wrap gap-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => fillDemo(acc.email)}
              className="rounded-full border border-[var(--color-line)] px-3 py-1 text-xs text-[var(--color-ink-soft)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
            >
              {acc.email}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-[var(--color-ink-faint)]">Password for all demo accounts: password123</p>
      </div>

      <p className="text-center text-sm text-[var(--color-ink-soft)]">
        New here?{' '}
        <Link to="/register" className="font-medium text-[var(--color-ink)] underline underline-offset-2">
          Create an account
        </Link>
      </p>
    </form>
  );
}
