import { deleteEntry, fetchLocalEntry } from '@/lib/sqlite/queries'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import React from 'react'
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native'

const EntryDetails = () => {
  const { id } = useLocalSearchParams<{ id: string }>()

  const { data, isLoading, error } = useQuery({
    queryKey: ['entries', id],
    queryFn: () => fetchLocalEntry(id)
  })

  const queryClient = useQueryClient()

  if (isLoading) return <ActivityIndicator />
  if (error || !data?.length) return <Text>Entry not found</Text>

  const entry = data[0]

  const handleDelete = async () => {
    await deleteEntry(id)
    console.log('entry deleted, navigating back')
    router.back()
    await queryClient.invalidateQueries({ queryKey: ['entries'] })
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {(entry.photo_uri || entry.photo_url) && (
        <Image source={{ uri: entry.photo_uri ?? entry.photo_url! }} style={styles.photo} />
      )}
      <Text style={styles.title}>{entry.title}</Text>
      <Text style={styles.description}>{entry.description}</Text>
      <Text style={styles.date}>{entry.date}</Text>
      <Text style={styles.coords}>{entry.latitude}, {entry.longitude}</Text>

      <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
        <Text style={styles.deleteText}>Delete Entry</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

export default EntryDetails

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12 },
  photo: { width: '100%', height: 240, borderRadius: 12 },
  title: { fontSize: 22, fontWeight: '600' },
  description: { fontSize: 15, color: '#666' },
  date: { fontSize: 13, color: '#999' },
  coords: { fontSize: 12, color: '#aaa' },
  deleteButton: { backgroundColor: '#E24B4A', padding: 16, borderRadius: 8, alignItems: 'center', marginTop: 24 },
  deleteText: { color: '#fff', fontWeight: '600' },
})
