import { clearDatabase, db } from './sqlite/db'
import { entriesTable } from './sqlite/schema'
import { supabase } from './supabase'

const fetchEntries = async () => {
  const { data, error } = await supabase.from('entries').select()
  if (error) throw new Error(`Error fetching entries from supabase: ${error.message}`)
  return data
}

export const fetchProfile = async (id: string) => {
  const { data, error } = await supabase.from('profiles').select().eq('id', id)
  console.log('fetchingProfile', data)
  if (error) throw new Error(`Error fetching profile: ${error.message}`)
  return data
}

export const hydrateLocalDatabase = async () => {
  await clearDatabase()
  const entries = await fetchEntries()

  if (!entries || entries.length === 0) return
  await db.insert(entriesTable).values(entries)
}
