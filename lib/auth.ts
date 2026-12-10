export const SESSION_KEY = "statix:session";
export const ACCOUNTS_KEY = "statix:accounts";

export type Session = {
  user: string;
  guest: boolean;
  tutorialSelesai: boolean;
};

export type LoginResult = {
  ok: boolean;
  message?: string;
};

export type StoredAccount = {
  username: string;
  namaLengkap?: string;
  passwordHash: string;
};

function hasWindow(): boolean {
  return typeof window !== "undefined";
}

export function getSession(): Session | null {
  if (!hasWindow()) return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<Session>;
    if (
      typeof parsed.user !== "string" ||
      typeof parsed.guest !== "boolean" ||
      typeof parsed.tutorialSelesai !== "boolean"
    ) {
      return null;
    }
    return {
      user: parsed.user,
      guest: parsed.guest,
      tutorialSelesai: parsed.tutorialSelesai,
    };
  } catch {
    return null;
  }
}

function saveSession(session: Session): void {
  if (!hasWindow()) return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event("statix:session-change"));
}

function readAccounts(): StoredAccount[] {
  if (!hasWindow()) return [];
  const raw = window.localStorage.getItem(ACCOUNTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is StoredAccount => {
      if (!item || typeof item !== "object") return false;
      const record = item as Record<string, unknown>;
      return (
        typeof record.username === "string" &&
        typeof record.passwordHash === "string" &&
        (record.namaLengkap === undefined || typeof record.namaLengkap === "string")
      );
    });
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]): void {
  if (!hasWindow()) return;
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function isValidUsername(username: string): boolean {
  return /^[A-Za-z0-9_]{3,20}$/.test(username);
}

export async function login(
  username: string,
  password: string,
): Promise<LoginResult> {
  const existing = getSession();
  const normalized = username.trim();
  const accounts = readAccounts();
  const account = accounts.find(
    (item) => item.username.toLowerCase() === normalized.toLowerCase(),
  );
  if (!account) {
    return { ok: false, message: "Username atau password salah" };
  }

  const passwordHash = await hashPassword(password);
  if (account.passwordHash !== passwordHash) {
    return { ok: false, message: "Username atau password salah" };
  }

  saveSession({
    user: account.username,
    guest: false,
    tutorialSelesai: existing?.tutorialSelesai ?? false,
  });
  return { ok: true };
}

export async function registerUser(
  username: string,
  password: string,
): Promise<LoginResult> {
  const normalized = username.trim();

  if (!isValidUsername(normalized)) {
    return {
      ok: false,
      message: "Username hanya boleh huruf, angka, dan garis bawah (3 sampai 20 karakter)",
    };
  }

  if (password.length < 6) {
    return { ok: false, message: "Password minimal 6 karakter" };
  }

  const accounts = readAccounts();
  const exists = accounts.some(
    (item) => item.username.toLowerCase() === normalized.toLowerCase(),
  );
  if (exists) {
    return { ok: false, message: "Username sudah dipakai" };
  }

  const passwordHash = await hashPassword(password);
  accounts.push({ username: normalized, passwordHash });
  writeAccounts(accounts);

  const existing = getSession();
  saveSession({
    user: normalized,
    guest: false,
    tutorialSelesai: existing?.tutorialSelesai ?? false,
  });

  return { ok: true };
}

export function loginAsGuest(): Session {
  const existing = getSession();
  const session: Session = {
    user: "Tamu",
    guest: true,
    tutorialSelesai: existing?.tutorialSelesai ?? false,
  };
  saveSession(session);
  return session;
}

export function logout(): void {
  if (!hasWindow()) return;
  window.localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("statix:session-change"));
}

export function requestLogout(): void {
  if (!hasWindow()) return;
  window.dispatchEvent(new Event("statix:request-logout"));
}

export function setTutorialDone(): void {
  const session = getSession();
  if (!session) return;
  saveSession({ ...session, tutorialSelesai: true });
}

export function getCurrentAccount(): StoredAccount | null {
  const session = getSession();
  if (!session || session.guest) return null;
  const accounts = readAccounts();
  return (
    accounts.find(
      (item) => item.username.toLowerCase() === session.user.toLowerCase(),
    ) ?? null
  );
}

export async function updateProfile(input: {
  namaLengkap?: string;
  username?: string;
}): Promise<LoginResult> {
  const session = getSession();
  if (!session || session.guest) {
    return { ok: false, message: "Kamu masuk sebagai Tamu. Daftar untuk menyimpan nama dan password." };
  }

  const accounts = readAccounts();
  const index = accounts.findIndex(
    (item) => item.username.toLowerCase() === session.user.toLowerCase(),
  );
  if (index < 0) {
    return { ok: false, message: "Akun tidak ditemukan" };
  }

  const account = accounts[index];
  const nextUsername = (input.username ?? account.username).trim();
  const nextNama = (input.namaLengkap ?? account.namaLengkap ?? "").trim();

  if (!isValidUsername(nextUsername)) {
    return { ok: false, message: "Username hanya boleh huruf, angka, dan garis bawah (3 sampai 20 karakter)" };
  }

  const usernameTaken = accounts.some(
    (item, i) => i !== index && item.username.toLowerCase() === nextUsername.toLowerCase(),
  );
  if (usernameTaken) {
    return { ok: false, message: "Username sudah dipakai" };
  }

  accounts[index] = {
    ...account,
    username: nextUsername,
    namaLengkap: nextNama,
  };
  writeAccounts(accounts);
  saveSession({ ...session, user: nextUsername });
  return { ok: true };
}

export async function changePassword(
  oldPassword: string,
  newPassword: string,
): Promise<LoginResult> {
  const session = getSession();
  if (!session || session.guest) {
    return { ok: false, message: "Kamu masuk sebagai Tamu. Daftar untuk menyimpan nama dan password." };
  }

  const accounts = readAccounts();
  const index = accounts.findIndex(
    (item) => item.username.toLowerCase() === session.user.toLowerCase(),
  );
  if (index < 0) {
    return { ok: false, message: "Akun tidak ditemukan" };
  }

  const account = accounts[index];
  const oldHash = await hashPassword(oldPassword);
  if (oldHash !== account.passwordHash) {
    return { ok: false, message: "Password lama salah" };
  }
  if (newPassword.length < 6) {
    return { ok: false, message: "Password baru minimal 6 karakter" };
  }

  const newHash = await hashPassword(newPassword);
  accounts[index] = { ...account, passwordHash: newHash };
  writeAccounts(accounts);
  return { ok: true };
}
