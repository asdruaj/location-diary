import { useAuth } from '@/hooks/useAuth'
import { router, Stack } from 'expo-router'
import { useEffect } from 'react'
import { ActivityIndicator } from 'react-native'

export default function AuthLayout () {
  const { isLoading, session } = useAuth()

  useEffect(() => {
    if (session && !isLoading) router.replace('/(app)/(tabs)')
  }, [session, isLoading])

  if (isLoading) return <ActivityIndicator />

  return (
    <Stack />
  )
}
