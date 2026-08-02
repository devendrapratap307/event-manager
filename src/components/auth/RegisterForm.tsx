import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Alert } from '../common/Alert';
import { useAuth } from '../../hooks/useAuth';

export function RegisterForm() {
  const { register, error } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await register({ name, email, password });
      navigate('/dashboard');
    } catch {
      // error surfaced via context state
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && <Alert message={error} />}
      <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Lee" required />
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
        placeholder="At least 6 characters"
        autoComplete="new-password"
        required
      />
      <Button type="submit" isLoading={isSubmitting} className="mt-2 w-full">
        Create account
      </Button>
      <p className="text-center text-sm text-[var(--color-ink-soft)]">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-[var(--color-ink)] underline underline-offset-2">
          Sign in
        </Link>
      </p>
    </form>
  );
}
