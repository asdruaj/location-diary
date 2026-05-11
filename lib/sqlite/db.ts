import { drizzle } from 'drizzle-orm/expo-sqlite'
import * as SQLite from 'expo-sqlite'
import * as schema from './schema'

const sqlite = SQLite.openDatabaseSync('location-diary.db')
sqlite.execSync('PRAGMA foreign_keys = ON')

export const db = drizzle(sqlite, { schema })

export const initializeDatabase = () => {
  sqlite.execSync(
    `
    CREATE TABLE IF NOT EXISTS entries (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    photo_uri TEXT,
    photo_url TEXT,
    latitude FLOAT NOT NULL,
    longitude FLOAT NOT NULL,
    date TEXT NOT NULL,
    created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_queue (
    id TEXT PRIMARY KEY,
    record_id TEXT NOT NULL,
    table_name TEXT NOT NULL,
    operation TEXT NOT NULL,
    retry_count INTEGER NOT NULL DEFAULT 0,
    payload TEXT NOT NULL,
    synced_at TEXT,
    created_at TEXT NOT NULL
    );
    `
  )
}

export const clearDatabase = async () => {
  console.log('clearDatabase called')
  sqlite.execSync(
    `
    DELETE FROM entries;
    `
  )
}
