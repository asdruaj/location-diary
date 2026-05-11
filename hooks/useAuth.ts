import { supabase } from '@/lib/supabase'
import { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { Alert } from 'react-native'

export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(true)
  const [session, setSession] = useState<Session | null>(null)

  const getSession = async () => {
    try {
      const { data, error } = await supabase.auth.getSession()
      if (error) throw error
      setSession(data.session)
    } catch (error) {
      if (__DEV__) console.log(error)
      Alert.alert('Auth failed', 'Please try again later')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    getSession()

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session)
    })

    return () => {
      data.subscription.unsubscribe()
    }
  }, [])

  return { isLoading, session }
}
