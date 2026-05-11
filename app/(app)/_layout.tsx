import { useAuth } from '@/hooks/useAuth'
import { hydrateLocalDatabase } from '@/lib/hydration'
import { sync } from '@/lib/sqlite/sync'
import NetInfo from '@react-native-community/netinfo'
import { useQueryClient } from '@tanstack/react-query'
import { router, Stack } from 'expo-router'
import { useEffect, useRef } from 'react'
import { ActivityIndicator } from 'react-native'

export default function AppLayout () {
  const { isLoading, session } = useAuth()
  const isHydrated = useRef(false)
  const isSyncing = useRef(false)
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!session && !isLoading) router.replace('/(auth)/login')
  }, [session, isLoading])

  useEffect(() => {
    const hydrate = async () => {
      if (!isHydrated.current) {
        isHydrated.current = true
        console.log('hydrating')
        await hydrateLocalDatabase()
        await sync()
        await queryClient.invalidateQueries({ queryKey: ['entries'] })
      }
    }
    hydrate()
  }, [queryClient])

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(async state => {
      if (state.isConnected && !isSyncing.current) {
        isSyncing.current = true
        await sync()
        await queryClient.invalidateQueries({ queryKey: ['entries'] })
        isSyncing.current = false
      }
    })

    return () => {
      unsubscribe()
    }
  }, [queryClient])

  if (isLoading) return <ActivityIndicator />
  return (
    <Stack />
  )
}
