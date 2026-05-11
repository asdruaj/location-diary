import { supabase } from '@/lib/supabase'
import { router } from 'expo-router'
import { useState } from 'react'
import { Button, Text, TextInput, View } from 'react-native'

export default function Login () {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw new Error('Error signin in', error)
    } catch (error) {
      setError((error as Error).message)
      console.log(error)
    }
  }

  return (
    <View>
      <TextInput value={email} onChangeText={setEmail} placeholder='Email' />
      <TextInput value={password} onChangeText={setPassword} placeholder='Password' secureTextEntry />
      {error && <Text>{error}</Text>}
      <Button title="Don't have an account? Sign up" onPress={() => router.replace('/(auth)/signup')} />
      <Button title='Login' onPress={handleLogin} />
    </View>
  )
}
