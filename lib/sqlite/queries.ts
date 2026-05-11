import { IPayload, ISyncQueue } from '@/types'
import { eq } from 'drizzle-orm'
import uuid from 'react-native-uuid'
import { db } from './db'
import { entriesTable, syncQueueTable } from './schema'

export const fetchLocalEntries = async () => {
  const entries = await db.select().from(entriesTable)
  return entries
}

export const fetchLocalEntry = async (id: string) => {
  const entry = await db.select().from(entriesTable).where(eq(entriesTable.id, id)).limit(1)
  return entry
}

export const deleteEntry = async (id:string) => {
  console.log('delete added to sync queue')
  await db.insert(syncQueueTable).values({
    id: uuid.v4() as string,
    record_id: id,
    table_name: 'entries',
    operation: 'DELETE',
    payload: JSON.stringify({ id }),
    retry_count: 0,
    synced_at: null,
    created_at: new Date().toISOString(),
  })

  console.log('delete added to sync queue')
  await db.delete(entriesTable).where(eq(entriesTable.id, id))
}

export const insertEntry = async (payload: IPayload, syncQueuePayload: ISyncQueue) => {
  await db.insert(entriesTable).values(payload)

  await db.insert(syncQueueTable).values({ ...syncQueuePayload, payload: JSON.stringify(syncQueuePayload.payload) })
}
