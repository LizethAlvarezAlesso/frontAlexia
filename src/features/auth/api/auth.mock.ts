import { ApiError, simulateLatency } from '@shared/api';
import type { Permission } from '@shared/lib';
import { ROLE_LABELS } from '../constants';
import type { Role, User } from '../types';
import type { AuthRepository } from './auth.repository';

/**
 * ⚠️ ADAPTADOR MOCK — SOLO PARA DESARROLLO Y DEMOSTRACIÓN DE ESTADOS DE LA UI.
 *
 * No es autenticación real: no hay hashing, cookies, tokens ni validación de servidor.
 * Las cuentas registradas viven en memoria y se pierden al recargar. Solo se guarda
 * el perfil público del usuario (nunca la contraseña) para mantener la sesión demo.
 * Se activa con VITE_USE_MOCKS=true.
 */

export const MOCK_DEMO_ACCOUNT = {
  email: 'demo@alexia.dev',
  password: 'demo-alexia-2026',
} as const;

/** Escenarios que se activan agregando el sufijo al correo, p. ej. ana+offline@alexia.dev. */
export const MOCK_EMAIL_SCENARIOS = {
  network: '+offline',
  server: '+error',
  rateLimit: '+limit',
} as const;

/** Tokens de ejemplo para las pantallas de restablecer contraseña y verificar correo. */
export const MOCK_TOKENS = {
  valid: 'demo-valid',
  expired: 'demo-expired',
} as const;

/** Permisos de ejemplo por rol. En producción los resuelve el backend. */
// Alexia AI: «viewer» solo ve el asistente (lectura) y «editor» puede consultar.
// Bandeja propia: la tienen todos los roles globales (migración 0007 del backend).
const VIEWER_PERMISSIONS: Permission[] = [
  'applications:read',
  'clients:read',
  'reports:read',
  'ai_assistant:access',
  'notifications:access',
];
const EDITOR_PERMISSIONS: Permission[] = [
  ...VIEWER_PERMISSIONS,
  'clients:create',
  'clients:update',
  'projects:read',
  'ai-agents:read',
  'analytics:read',
  'ai_assistant:chat',
];
const MOCK_PERMISSIONS: Record<Role, Permission[]> = {
  viewer: VIEWER_PERMISSIONS,
  editor: EDITOR_PERMISSIONS,
  admin: [
    ...EDITOR_PERMISSIONS,
    'clients:delete',
    'users:access',
    'users:read',
    'users:create',
    'users:update',
    'users:suspend',
    'users:revoke_sessions',
    'users:delete',
    'modules:read',
    'modules:manage',
    'roles:read',
    'roles:manage',
    'permissions:read',
    'permissions:manage',
    'permissions:assign',
    'security_groups:access',
    'security_groups:read',
    'security_groups:manage',
    'security_groups:delegate',
    'roles:assign',
    'organizations:read',
    'audit:read',
    'settings:read',
  ],
};

const withPermissions = (user: User): User => {
  const role = user.role ?? 'viewer';
  return { ...user, roleNames: [ROLE_LABELS[role]], permissions: MOCK_PERMISSIONS[role] };
};

const SESSION_KEY = 'alexia.mock.session';
const LATENCY_MS = 700;

interface MockAccount {
  user: User;
  password: string;
}

const accounts = new Map<string, MockAccount>([
  [
    MOCK_DEMO_ACCOUNT.email,
    {
      password: MOCK_DEMO_ACCOUNT.password,
      user: { id: 1, name: 'Equipo Alexia', email: MOCK_DEMO_ACCOUNT.email, role: 'admin', emailVerified: true },
    },
  ],
]);

function applyEmailScenario(email: string) {
  const normalized = email.toLowerCase();
  if (normalized.includes(MOCK_EMAIL_SCENARIOS.network)) {
    throw new ApiError(0, 'No se pudo conectar con el servidor.');
  }
  if (normalized.includes(MOCK_EMAIL_SCENARIOS.server)) {
    throw new ApiError(500, 'Internal Server Error');
  }
  if (normalized.includes(MOCK_EMAIL_SCENARIOS.rateLimit)) {
    throw new ApiError(429, 'Too Many Requests', { code: 'RATE_LIMITED' });
  }
}

function validateToken(token: string) {
  if (token === MOCK_TOKENS.expired) throw new ApiError(410, 'Token expired', { code: 'TOKEN_EXPIRED' });
  if (token !== MOCK_TOKENS.valid) throw new ApiError(400, 'Token invalid', { code: 'TOKEN_INVALID' });
}

const sessionStore = {
  read(): User | null {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) ?? localStorage.getItem(SESSION_KEY);
      return raw ? withPermissions(JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  },
  write(user: User, persistent: boolean) {
    try {
      (persistent ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(user));
    } catch {
      /* almacenamiento no disponible */
    }
  },
  clear() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* almacenamiento no disponible */
    }
  },
};

export const authMock: AuthRepository = {
  async login({ email, password, rememberMe }) {
    await simulateLatency(LATENCY_MS);
    applyEmailScenario(email);
    const account = accounts.get(email.toLowerCase());
    if (!account || account.password !== password) {
      throw new ApiError(401, 'Invalid credentials', { code: 'INVALID_CREDENTIALS' });
    }
    sessionStore.write(account.user, rememberMe);
    return { user: withPermissions(account.user) };
  },

  async register({ fullName, email, password }) {
    await simulateLatency(LATENCY_MS);
    applyEmailScenario(email);
    const key = email.toLowerCase();
    if (accounts.has(key)) throw new ApiError(409, 'Conflict', { code: 'REGISTRATION_FAILED' });
    accounts.set(key, {
      password,
      user: { id: accounts.size + 1, name: fullName, email: key, role: 'viewer', emailVerified: false },
    });
    return { email: key, requiresEmailVerification: true };
  },

  async logout() {
    await simulateLatency(200);
    sessionStore.clear();
  },

  async me() {
    await simulateLatency(150);
    return sessionStore.read();
  },

  async refresh() {
    return sessionStore.read() !== null;
  },

  async changePassword({ currentPassword, newPassword }) {
    await simulateLatency(LATENCY_MS);
    const user = sessionStore.read();
    const account = user ? accounts.get(user.email.toLowerCase()) : undefined;
    if (!user || !account) throw new ApiError(401, 'Unauthorized', { code: 'AUTHENTICATION_REQUIRED' });
    if (account.password !== currentPassword) {
      throw new ApiError(400, 'Invalid current password', { code: 'CURRENT_PASSWORD_INVALID' });
    }
    if (newPassword === currentPassword) {
      throw new ApiError(400, 'Same password', { code: 'PASSWORD_POLICY_VIOLATION' });
    }
    account.password = newPassword;
    account.user = { ...account.user, mustChangePassword: false };
    sessionStore.write({ ...user, mustChangePassword: false }, localStorage.getItem(SESSION_KEY) !== null);
  },

  async forgotPassword({ email }) {
    await simulateLatency(LATENCY_MS);
    applyEmailScenario(email);
  },

  async resetPassword({ token }) {
    await simulateLatency(LATENCY_MS);
    validateToken(token);
  },

  async verifyEmail({ token }) {
    await simulateLatency(LATENCY_MS);
    validateToken(token);
  },

  async resendVerification({ email }) {
    await simulateLatency(LATENCY_MS);
    applyEmailScenario(email);
  },

  getOAuthUrl() {
    return null;
  },
};
