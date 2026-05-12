import { useEntries } from '@/hooks/useEntries'
import { sync } from '@/lib/sqlite/sync'
import { useQueryClient } from '@tanstack/react-query'
import { router, useFocusEffect } from 'expo-router'
import React, { useCallback } from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import ClusteredMapView from 'react-native-map-clustering'
import { Marker } from 'react-native-maps'

const Homepage = () => {
  const { entries } = useEntries()
  const queryClient = useQueryClient()
  useFocusEffect(
    useCallback(() => {
      queryClient.invalidateQueries({ queryKey: ['entries'] })
    }, [queryClient])
  )
  return (
    <View style={styles.MapView}>
      <ClusteredMapView
        style={styles.MapView}
        initialRegion={{
          latitude: 10.23,
          longitude: -64.59,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        {
            entries && entries?.length > 0 &&
            entries?.map((entry) => (
              <Marker
                key={entry.id}
                coordinate={{ latitude: entry.latitude, longitude: entry.longitude }}
                title={entry.title}
                description={entry.description ? entry.description : ''}
                onCalloutPress={() => router.push({ pathname: '/(app)/entries/[id]', params: { id: entry.id } })}
              >

                {(entry.photo_uri || entry.photo_url) && (
                  <View style={styles.pinImageContainer}>
                    <Image
                      source={{ uri: entry.photo_uri ?? entry.photo_url! }}
                      style={styles.image}
                    />
                  </View>
                )}

              </Marker>
            ))
            }

      </ClusteredMapView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/(app)/entries/entry-form')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={{
          position: 'absolute',
          bottom: 64,
          right: 24,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: '#2D5A4E',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        onPress={() => sync()}
      >
        <Text style={styles.fabText}>Sync</Text>
      </TouchableOpacity>

      {(!entries || entries.length === 0) && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No entries yet</Text>
          <Text style={styles.emptySubtext}>Tap + to add your first memory</Text>
        </View>
      )}

    </View>

  )
}

const styles = StyleSheet.create({
  MapView: {
    flex: 1
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2D5A4E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    color: '#fff',
    fontSize: 28,
    lineHeight: 32,
  },
  pinImageContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#fff',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4
  },
  image: {
    width: '100%',
    height: '100%'
  },
  emptyContainer: {
    position: 'absolute',
    top: '50%',
    alignSelf: 'center',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    opacity: 0.7,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyText: {
    fontSize: 16,
    color: '#5C524F',
    fontWeight: '500'
  },
  emptySubtext: {
    fontSize: 13,
    color: '#9E9590'
  },
})

export default Homepage
