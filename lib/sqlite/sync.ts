import { IPayload, StorageBucket } from '@/types'
import { decode } from 'base64-arraybuffer'
import { and, eq, isNull, lt } from 'drizzle-orm'
import * as FileSystem from 'expo-file-system/legacy'
import uuid from 'react-native-uuid'
import { supabase } from '../supabase'
import { db } from './db'
import { entriesTable, syncQueueTable } from './schema'

export const addToSyncQueue = async (id: string, operation:string, payload: IPayload) => {
  const now = new Date().toISOString()

  await db.insert(syncQueueTable).values({
    id: uuid.v4() as string,
    record_id: id,
    table_name: 'entries',
    operation,
    payload: JSON.stringify(payload),
    retry_count: 0,
    synced_at: null,
    created_at: now,
  })
}

export const sync = async () => {
  const pendingRows = await db.select()
    .from(syncQueueTable)
    .where(and(isNull(syncQueueTable.synced_at), lt(syncQueueTable.retry_count, 3)))
    .orderBy(syncQueueTable.created_at)

  console.log('pending rows:', pendingRows.length, JSON.stringify(pendingRows))
  for (const row of pendingRows) {
    try {
      const payload = JSON.parse(row.payload)
      console.log('photo_uri in payload:', payload.photo_uri)

      if (payload.photo_uri) {
        const publicUrl = await handleImageSelected(payload.photo_uri, 'entries', 'entry')
        payload.photo_url = publicUrl
      }

      delete payload.photo_uri

      if (row.operation === 'INSERT') {
        const { error } = await supabase.from('entries').upsert(payload)

        if (error) throw error
        await db.update(entriesTable).set({ photo_url: payload.photo_url, photo_uri: null }).where(eq(entriesTable.id, payload.id))
      }

      if (row.operation === 'DELETE') {
        console.log(row.operation)
        const { error } = await supabase.from('entries').delete().eq('id', payload.id)
        if (error) throw error
      }

      await db.update(syncQueueTable)
        .set({ synced_at: new Date().toISOString() })
        .where(eq(syncQueueTable.id, row.id))
    } catch (error) {
      console.log(`Failed to sync row ${row.id}:`, error)
      await db.update(syncQueueTable)
        .set({ retry_count: row.retry_count + 1 })
        .where(eq(syncQueueTable.id, row.id))
    }
  }
}

export const handleImageSelected = async (uri: string, bucket: StorageBucket, prefix: string) => {
  const { data: { session } } = await supabase.auth.getSession()
  console.log('session in upload:', session?.user.id)
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64
  })
  const filename = `${session?.user.id}/${prefix}_${uuid.v4()}`
  console.log('base64 length:', base64.length)
  const { error } = await supabase.storage.from(bucket).upload(filename, decode(base64), { upsert: true, contentType: 'image/jpeg' })
  console.log('upload error:', error)
  console.log('uploading to storage', filename, error)
  if (error) throw error

  const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(filename)

  return publicUrl
}
