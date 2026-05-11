import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const entriesTable = sqliteTable('entries', {
  id: text('id')
    .primaryKey()
    .notNull(),
  user_id: text('user_id')
    .notNull(),
  title: text('title')
    .notNull(),
  description: text('description'),
  photo_uri: text('photo_uri'),
  photo_url: text('photo_url'),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  date: text('date').notNull(),
  created_at: text('created_at').notNull(),
})

export const syncQueueTable = sqliteTable('sync_queue', {
  id: text('id')
    .primaryKey()
    .notNull(),
  record_id: text('record_id').notNull(),
  table_name: text('table_name')
    .notNull(),
  operation: text('operation')
    .notNull(),
  retry_count: integer('retry_count').notNull().default(0),
  payload: text('payload').notNull(),
  synced_at: text('synced_at'),
  created_at: text('created_at').notNull(),
})
