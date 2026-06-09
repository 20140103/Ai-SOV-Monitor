import { hashPassword } from '../lib/auth';

export interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  name: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserPublic {
  id: string;
  email: string;
  name: string | null;
  created_at: string;
}

export function toPublicUser(row: UserRow): UserPublic {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    created_at: row.created_at,
  };
}

export async function findUserByEmail(db: D1Database, email: string): Promise<UserRow | null> {
  return db
    .prepare(`SELECT * FROM users WHERE email = ? COLLATE NOCASE`)
    .bind(email.trim().toLowerCase())
    .first<UserRow>();
}

export async function findUserById(db: D1Database, id: string): Promise<UserRow | null> {
  return db.prepare(`SELECT * FROM users WHERE id = ?`).bind(id).first<UserRow>();
}

export async function createUser(
  db: D1Database,
  email: string,
  password: string,
  name?: string,
): Promise<UserPublic> {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await findUserByEmail(db, normalizedEmail);
  if (existing) throw new Error('该邮箱已注册');

  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(password);
  const displayName = name?.trim() || null;

  await db
    .prepare(
      `INSERT INTO users (id, email, password_hash, name)
       VALUES (?, ?, ?, ?)`,
    )
    .bind(id, normalizedEmail, passwordHash, displayName)
    .run();

  const created = await findUserById(db, id);
  if (!created) throw new Error('注册失败');
  return toPublicUser(created);
}

export async function updateUserProfile(
  db: D1Database,
  id: string,
  name: string | null,
): Promise<UserPublic | null> {
  const result = await db
    .prepare(
      `UPDATE users
       SET name = ?, updated_at = datetime('now')
       WHERE id = ?`,
    )
    .bind(name, id)
    .run();
  if ((result.meta.changes ?? 0) === 0) return null;
  const user = await findUserById(db, id);
  return user ? toPublicUser(user) : null;
}

export async function updateUserPassword(
  db: D1Database,
  id: string,
  passwordHash: string,
): Promise<boolean> {
  const result = await db
    .prepare(
      `UPDATE users
       SET password_hash = ?, updated_at = datetime('now')
       WHERE id = ?`,
    )
    .bind(passwordHash, id)
    .run();
  return (result.meta.changes ?? 0) > 0;
}
