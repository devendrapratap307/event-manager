import { v4 as uuid } from 'uuid';
import type { Invitation, User } from '../types';
import { colorFromSeed } from '../utils/color';

interface StoredUser extends User {
  passwordHash: string;
}

interface Database {
  users: StoredUser[];
  invitations: Invitation[];
}

const DB_KEY = 'em_mock_database_v1';

/** Not real security - mirrors where bcrypt will live server-side later. */
function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = (hash << 5) - hash + password.charCodeAt(i);
    hash |= 0;
  }
  return `h_${hash}`;
}

function daysFromNow(days: number, hour = 18): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

function seedDatabase(): Database {
  const alice: StoredUser = {
    id: uuid(),
    name: 'Alice Carter',
    email: 'alice@example.com',
    passwordHash: hashPassword('password123'),
    avatarColor: colorFromSeed('alice@example.com'),
    bio: 'Product designer who loves hosting dinner parties.',
    location: 'Austin, TX',
    createdAt: daysFromNow(-120, 9),
  };
  const ben: StoredUser = {
    id: uuid(),
    name: 'Ben Osei',
    email: 'ben@example.com',
    passwordHash: hashPassword('password123'),
    avatarColor: colorFromSeed('ben@example.com'),
    bio: 'Backend engineer, weekend hiker.',
    location: 'Denver, CO',
    createdAt: daysFromNow(-90, 9),
  };
  const priya: StoredUser = {
    id: uuid(),
    name: 'Priya Nair',
    email: 'priya@example.com',
    passwordHash: hashPassword('password123'),
    avatarColor: colorFromSeed('priya@example.com'),
    bio: 'Runs the neighborhood book club.',
    location: 'Seattle, WA',
    createdAt: daysFromNow(-60, 9),
  };

  const invitations: Invitation[] = [
    {
      id: uuid(),
      eventTitle: 'Rooftop Game Night',
      message: 'Bringing snacks and the good board games - hope you can make it!',
      eventDate: daysFromNow(5, 19),
      location: 'Alice\'s place, Rooftop',
      status: 'pending',
      senderId: alice.id,
      senderName: alice.name,
      receiverId: ben.id,
      receiverName: ben.name,
      createdAt: daysFromNow(-1, 10),
    },
    {
      id: uuid(),
      eventTitle: 'Trailhead Sunrise Hike',
      message: 'Meeting at the trailhead at 6am sharp, coffee on me.',
      eventDate: daysFromNow(3, 6),
      location: 'Bear Creek Trailhead',
      status: 'accepted',
      senderId: ben.id,
      senderName: ben.name,
      receiverId: alice.id,
      receiverName: alice.name,
      createdAt: daysFromNow(-4, 8),
      respondedAt: daysFromNow(-3, 12),
    },
    {
      id: uuid(),
      eventTitle: 'Book Club: Monthly Meetup',
      message: 'This month we\'re discussing "The Midnight Library". Bring snacks!',
      eventDate: daysFromNow(9, 18),
      location: 'Priya\'s living room',
      status: 'pending',
      senderId: priya.id,
      senderName: priya.name,
      receiverId: alice.id,
      receiverName: alice.name,
      createdAt: daysFromNow(-2, 14),
    },
    {
      id: uuid(),
      eventTitle: 'Product Launch Watch Party',
      message: 'Come watch the keynote with us, pizza is ordered.',
      eventDate: daysFromNow(-2, 17),
      location: 'Ben\'s apartment',
      status: 'declined',
      senderId: alice.id,
      senderName: alice.name,
      receiverId: priya.id,
      receiverName: priya.name,
      createdAt: daysFromNow(-10, 9),
      respondedAt: daysFromNow(-9, 11),
    },
  ];

  return { users: [alice, ben, priya], invitations };
}

function load(): Database {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    const seeded = seedDatabase();
    localStorage.setItem(DB_KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    return JSON.parse(raw) as Database;
  } catch {
    const seeded = seedDatabase();
    localStorage.setItem(DB_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

function persist(db: Database): void {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

/**
 * Repository-style accessor over the mock database. Keeping every read/write
 * behind this module means the future real API client only needs to
 * replace this file's internals, not any calling code (Dependency Inversion).
 */
export const mockDb = {
  hashPassword,

  findUserByEmail(email: string): StoredUser | undefined {
    const db = load();
    return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },

  findUserById(id: string): StoredUser | undefined {
    const db = load();
    return db.users.find((u) => u.id === id);
  },

  createUser(input: { name: string; email: string; password: string }): StoredUser {
    const db = load();
    const user: StoredUser = {
      id: uuid(),
      name: input.name,
      email: input.email,
      passwordHash: hashPassword(input.password),
      avatarColor: colorFromSeed(input.email),
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    persist(db);
    return user;
  },

  updateUser(id: string, patch: Partial<Pick<User, 'name' | 'bio' | 'location'>>): StoredUser | undefined {
    const db = load();
    const user = db.users.find((u) => u.id === id);
    if (!user) return undefined;
    Object.assign(user, patch);
    persist(db);
    return user;
  },

  listInvitationsForUser(userId: string): Invitation[] {
    const db = load();
    return db.invitations.filter((i) => i.senderId === userId || i.receiverId === userId);
  },

  createInvitation(invitation: Invitation): Invitation {
    const db = load();
    db.invitations.push(invitation);
    persist(db);
    return invitation;
  },

  updateInvitationStatus(id: string, status: Invitation['status']): Invitation | undefined {
    const db = load();
    const invite = db.invitations.find((i) => i.id === id);
    if (!invite) return undefined;
    invite.status = status;
    invite.respondedAt = new Date().toISOString();
    persist(db);
    return invite;
  },

  toPublicUser(user: StoredUser): User {
    const { passwordHash: _passwordHash, ...publicUser } = user;
    return publicUser;
  },
};

export const DEMO_ACCOUNTS = [
  { email: 'alice@example.com', password: 'password123' },
  { email: 'ben@example.com', password: 'password123' },
  { email: 'priya@example.com', password: 'password123' },
];
