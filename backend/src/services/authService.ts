import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Db } from '../db';
import { AppError } from '../errors';

export type Role = 'user' | 'admin';
export interface User { id: number; name: string; email: string; role: Role }
export interface NewUser { name: string; email: string; password: string }

/** Cost factor 10 is the bcrypt default: slow for attackers, fast enough to log in. */
const HASH_ROUNDS = 10;

export function createUser(db: Db, input: NewUser, role: Role = 'user'): User {
  const email = input.email.toLowerCase();
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
    throw new AppError(409, 'This email is already registered');
  }
  const { lastInsertRowid } = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(input.name, email, bcrypt.hashSync(input.password, HASH_ROUNDS), role);
  return { id: Number(lastInsertRowid), name: input.name, email, role };
}

export function verifyCredentials(db: Db, email: string, password: string): User {
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as
    (User & { password_hash: string }) | undefined;
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    throw new AppError(401, 'Invalid email or password');
  }
  return { id: row.id, name: row.name, email: row.email, role: row.role };
}

export function issueToken(user: User, secret: string): string {
  return jwt.sign({ sub: String(user.id) }, secret, { expiresIn: '12h' });
}

export function findUser(db: Db, id: number): User | undefined {
  return db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(id) as User | undefined;
}
