import { useState, type FormEvent } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/common/Card';
import { Avatar } from '../components/common/Avatar';
import { Input } from '../components/common/Input';
import { TextArea } from '../components/common/TextArea';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { useAuth } from '../hooks/useAuth';
import { userService } from '../api/userService';
import { dateFmt } from '../utils/date';

export function ProfilePage() {
  const { user, updateLocalUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [location, setLocation] = useState(user?.location ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!user) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsSaving(true);
    try {
      const updated = await userService.updateProfile(user.id, { name, bio, location });
      updateLocalUser(updated);
      setSuccessMessage('Profile updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <div>
          <h1 className="font-display text-2xl font-medium text-[var(--color-ink)]">Your profile</h1>
          <p className="mt-1 text-sm text-[var(--color-ink-soft)]">Update how others see you across invitations.</p>
        </div>

        <Card className="flex items-center gap-4 p-5">
          <Avatar name={user.name} color={user.avatarColor} size="lg" />
          <div>
            <p className="font-display text-lg font-medium text-[var(--color-ink)]">{user.name}</p>
            <p className="text-sm text-[var(--color-ink-soft)]">{user.email}</p>
            <p className="mt-1 font-mono text-xs text-[var(--color-ink-faint)]">
              Member since {dateFmt.fullDate(user.createdAt)}
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && <Alert message={error} />}
            {successMessage && <Alert message={successMessage} variant="info" />}
            <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Email" value={user.email} disabled title="Email cannot be changed" />
            <Input
              label="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, State"
            />
            <TextArea
              label="Bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A short line about yourself"
            />
            <Button type="submit" isLoading={isSaving} className="self-start">
              Save changes
            </Button>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
