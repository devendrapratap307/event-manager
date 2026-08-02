import { useState, type FormEvent } from 'react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { TextArea } from '../common/TextArea';
import { Button } from '../common/Button';
import { Alert } from '../common/Alert';
import type { CreateInvitationPayload } from '../../types';

interface SendInvitationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (payload: CreateInvitationPayload) => Promise<void>;
}

const emptyForm: CreateInvitationPayload = {
  receiverEmail: '',
  eventTitle: '',
  message: '',
  eventDate: '',
  location: '',
};

export function SendInvitationModal({ isOpen, onClose, onSend }: SendInvitationModalProps) {
  const [form, setForm] = useState<CreateInvitationPayload>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = (patch: Partial<CreateInvitationPayload>) => setForm((prev) => ({ ...prev, ...patch }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await onSend(form);
      setForm(emptyForm);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send invitation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setForm(emptyForm);
    setError(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Send an invitation">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && <Alert message={error} />}
        <Input
          label="Recipient email"
          type="email"
          value={form.receiverEmail}
          onChange={(e) => update({ receiverEmail: e.target.value })}
          placeholder="friend@example.com"
          required
        />
        <Input
          label="Event title"
          value={form.eventTitle}
          onChange={(e) => update({ eventTitle: e.target.value })}
          placeholder="Rooftop Game Night"
          required
        />
        <TextArea
          label="Message"
          value={form.message}
          onChange={(e) => update({ message: e.target.value })}
          placeholder="Would love for you to join!"
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Date & time"
            type="datetime-local"
            value={form.eventDate}
            onChange={(e) => update({ eventDate: e.target.value })}
            required
          />
          <Input
            label="Location (optional)"
            value={form.location}
            onChange={(e) => update({ location: e.target.value })}
            placeholder="Venue or address"
          />
        </div>
        <div className="mt-2 flex gap-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" className="flex-1" isLoading={isSubmitting}>
            Send invitation
          </Button>
        </div>
      </form>
    </Modal>
  );
}
