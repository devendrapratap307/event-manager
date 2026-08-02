import { useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { EventCalendar } from '../components/calendar/EventCalendar';
import { DashboardStats } from '../components/dashboard/DashboardStats';
import { Tabs } from '../components/common/Tabs';
import { InvitationList } from '../components/dashboard/InvitationList';
import { SendInvitationModal } from '../components/dashboard/SendInvitationModal';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { Spinner } from '../components/common/Spinner';
import { useAuth } from '../hooks/useAuth';
import { useInvitations } from '../hooks/useInvitations';
import { isSameDay, dateFmt } from '../utils/date';

type TabKey = 'sent' | 'received';

export function DashboardPage() {
  const { user } = useAuth();
  const { sent, received, isLoading, error, sendInvitation, respondToInvitation } = useInvitations();
  const [activeTab, setActiveTab] = useState<TabKey>('received');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [respondError, setRespondError] = useState<string | null>(null);

  const allInvitations = useMemo(() => [...sent, ...received], [sent, received]);

  const activeList = activeTab === 'sent' ? sent : received;
  const visibleList = useMemo(() => {
    if (!selectedDate) return activeList;
    return activeList.filter((inv) => isSameDay(new Date(inv.eventDate), selectedDate));
  }, [activeList, selectedDate]);

  const pendingReceivedCount = received.filter((i) => i.status === 'pending').length;
  const upcomingCount = allInvitations.filter(
    (i) => new Date(i.eventDate).getTime() > Date.now() && i.status !== 'declined'
  ).length;

  const handleRespond = async (id: string, status: 'accepted' | 'declined') => {
    setRespondError(null);
    setRespondingId(id);
    try {
      await respondToInvitation(id, status);
    } catch (err) {
      setRespondError(err instanceof Error ? err.message : 'Could not update the invitation.');
    } finally {
      setRespondingId(null);
    }
  };

  if (!user) return null;

  return (
    <AppShell>
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-medium text-[var(--color-ink)]">
              Welcome back, {user.name.split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-[var(--color-ink-soft)]">Here's what's on your calendar.</p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>+ Send invitation</Button>
        </div>

        <DashboardStats
          stats={[
            { label: 'Pending for you', value: pendingReceivedCount, accent: 'var(--color-gold)' },
            { label: 'Upcoming events', value: upcomingCount, accent: 'var(--color-slate)' },
            { label: 'Invitations sent', value: sent.length, accent: 'var(--color-ink)' },
            { label: 'Invitations received', value: received.length, accent: 'var(--color-moss)' },
          ]}
        />

        {error && <Alert message={error} />}
        {respondError && <Alert message={respondError} />}

        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <div className="rounded-sm border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-4">
            <EventCalendar
              invitations={allInvitations}
              currentUserId={user.id}
              selectedDate={selectedDate}
              onSelectDate={(d) => setSelectedDate((prev) => (prev && isSameDay(prev, d) ? null : d))}
            />
            {selectedDate && (
              <div className="mt-4 flex items-center justify-between rounded-sm bg-[var(--color-paper)] px-3 py-2 text-sm">
                <span className="text-[var(--color-ink-soft)]">Showing events on {dateFmt.fullDate(selectedDate)}</span>
                <button
                  onClick={() => setSelectedDate(null)}
                  className="text-xs font-medium text-[var(--color-slate)] hover:underline"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          <div>
            <Tabs
              tabs={[
                { key: 'received', label: 'Received', count: received.length },
                { key: 'sent', label: 'Sent', count: sent.length },
              ]}
              activeKey={activeTab}
              onChange={(key) => setActiveTab(key as TabKey)}
            />
            <div className="pt-4">
              {isLoading ? (
                <div className="py-14">
                  <Spinner label="Loading invitations…" />
                </div>
              ) : (
                <InvitationList
                  invitations={visibleList}
                  direction={activeTab}
                  onRespond={activeTab === 'received' ? handleRespond : undefined}
                  respondingId={respondingId}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <SendInvitationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSend={sendInvitation} />
    </AppShell>
  );
}
