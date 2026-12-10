import { DatabaseSync } from 'node:sqlite';
import fs from 'fs';
import path from 'path';
const dbPath = process.env.DATABASE_PATH || './data/app.db';
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
export const db = new DatabaseSync(dbPath);
export async function run(sql: string, p: any[] = []) { db.prepare(sql).run(...p); }
export async function all<T>(sql: string, p: any[] = []): Promise<T[]> { return db.prepare(sql).all(...p) as T[]; }
export async function get<T>(sql: string, p: any[] = []): Promise<T | undefined> { return db.prepare(sql).get(...p) as T | undefined; }
export async function initDb() {
  await run(`CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,created_at TEXT NOT NULL)`);
  await run(`CREATE TABLE IF NOT EXISTS documents(id TEXT PRIMARY KEY,user_id TEXT NOT NULL,filename TEXT NOT NULL,original_name TEXT NOT NULL,version INTEGER NOT NULL,status TEXT NOT NULL,page_count INTEGER,created_at TEXT NOT NULL)`);
  await run(`CREATE TABLE IF NOT EXISTS chunks(id TEXT PRIMARY KEY,document_id TEXT NOT NULL,user_id TEXT NOT NULL,page INTEGER,ord INTEGER,content TEXT NOT NULL,tf_json TEXT NOT NULL)`);
  await run(`CREATE VIRTUAL TABLE IF NOT EXISTS chunks_fts USING fts5(content, content='chunks', content_rowid='rowid')`);
  await run(`CREATE TABLE IF NOT EXISTS conversations(id TEXT PRIMARY KEY,user_id TEXT NOT NULL,title TEXT,created_at TEXT NOT NULL)`);
  await run(`CREATE TABLE IF NOT EXISTS messages(id TEXT PRIMARY KEY,conversation_id TEXT NOT NULL,user_id TEXT NOT NULL,role TEXT NOT NULL,content TEXT NOT NULL,citations_json TEXT,created_at TEXT NOT NULL)`);
}
