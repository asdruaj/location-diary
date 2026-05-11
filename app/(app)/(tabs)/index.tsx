import { useEntries } from '@/hooks/useEntries'
import { sync } from '@/lib/sqlite/sync'
import { useQueryClient } from '@tanstack/react-query'
import { router, useFocusEffect } from 'expo-router'
import React, { useCallback } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import MapView, { Marker } from 'react-native-maps'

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
      <MapView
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
              />
            ))
            }

      </MapView>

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
  }
})

export default Homepage
