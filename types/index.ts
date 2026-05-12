export interface IPayload {
  id: string
  user_id: string
  title: string
  description: string
  photo_uri: string | null
  photo_url: string | null
  latitude: number
  longitude: number
  date: string
  created_at: string
}

export interface ISyncQueue {
  id: string,
  record_id: string
  table_name: string
  operation: string
  payload: IPayload
  retry_count: number
  synced_at: string | null,
  created_at: string,
}

export type StorageBucket = 'entries' | 'avatars'
