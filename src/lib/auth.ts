// Backend integration point: Replace mock validation with POST /api/auth/login

export interface User {
  id: string;
  username: string;
  role: 'ADMIN' | 'OFFICER';
  displayName: string;
  assignedWard?: string;
  wardName?: string;
  avatarInitials: string;
}

export interface AuthToken {
  token: string;
  user: User;
  expiresAt: number;
}

// Mock user database — seeded equivalent of backend/auth/seed.py
const MOCK_USERS: Array<User & { password: string }> = [
  {
    id: 'usr-admin-001',
    username: 'admin',
    password: 'admin123',
    role: 'ADMIN',
    displayName: 'Arjun Mehta',
    avatarInitials: 'AM',
  },
  {
    id: 'usr-officer-001',
    username: 'officer1',
    password: 'officer123',
    role: 'OFFICER',
    displayName: 'Priya Nair',
    assignedWard: 'ward-05',
    wardName: 'Ward 05',
    avatarInitials: 'PN',
  },
];

// Mock JWT generation — backend generates real JWT with bcrypt verification
function generateMockToken(userId: string): string {
  const payload = btoa(
    JSON.stringify({ sub: userId, iat: Date.now(), exp: Date.now() + 86400000 })
  );
  return `mock.${payload}.signature`;
}

export function login(
  username: string,
  password: string
): AuthToken | null {
  const user = MOCK_USERS.find(
    (u) => u.username === username && u.password === password
  );
  if (!user) return null;
  const { password: _pw, ...safeUser } = user;
  return {
    token: generateMockToken(user.id),
    user: safeUser,
    expiresAt: Date.now() + 86400000,
  };
}

export function saveAuth(auth: AuthToken): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('aquapredict_token', auth.token);
  localStorage.setItem('aquapredict_user', JSON.stringify(auth.user));
  localStorage.setItem('aquapredict_expires', String(auth.expiresAt));
}

export function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('aquapredict_user');
    const expires = localStorage.getItem('aquapredict_expires');
    if (!raw || !expires) return null;
    if (Date.now() > Number(expires)) {
      clearAuth();
      return null;
    }
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function clearAuth(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('aquapredict_token');
  localStorage.removeItem('aquapredict_user');
  localStorage.removeItem('aquapredict_expires');
}

export function getRedirectPath(role: 'ADMIN' | 'OFFICER'): string {
  return role === 'ADMIN' ? '/admin-dashboard' : '/officer-dashboard';
}