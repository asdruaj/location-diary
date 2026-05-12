import { useAuth } from '@/hooks/useAuth'
import { fetchProfile } from '@/lib/hydration'
import { clearDatabase } from '@/lib/sqlite/db'
import { handleImageSelected } from '@/lib/sqlite/sync'
import { supabase } from '@/lib/supabase'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as ImagePicker from 'expo-image-picker'
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'

const ProfileScreen = () => {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const queryClient = useQueryClient()
  const { session } = useAuth()
  const { isLoading, data: profile, error } = useQuery({
    queryKey: ['profiles'],
    queryFn: () => fetchProfile(session!.user.id),
    enabled: !!session,
  })

  useEffect(() => {
    if (error) Alert.alert('Error', 'Failed to load profile')
    console.log(error)
  }, [error])

  useEffect(() => {
    setFirstName(profile?.[0].first_name ?? '')
    setLastName(profile?.[0].last_name ?? '')
  }, [profile])

  const { mutate: saveProfile, isPending } = useMutation({
    mutationFn: async () => {
      return await supabase.from('profiles').update({ first_name: firstName, last_name: lastName }).eq('id', session?.user.id)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['profiles'] })
    },
    onError: (error) => {
      console.log(error)
    }
  })

  if (isLoading) return <ActivityIndicator />

  const user = profile?.[0]

  const pickFromCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync()

      if (status !== 'granted') return Alert.alert('Sorry, we need camera permissions to make this work!')
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5
      })

      if (!result.canceled) {
        const publicUrl = await handleImageSelected(result.assets[0].uri, 'avatars', 'avatar')
        await supabase.from('profiles').update({ photo_url: publicUrl }).eq('id', session?.user.id)
        await queryClient.invalidateQueries({ queryKey: ['profiles'] })
      }
    } catch (error) {
      if (__DEV__) console.log(error)
      Alert.alert('Opps', 'Something went wrong, try again later')
    }
  }

  // IMAGE PICKER CONFIG FROM LIBRARY

  const pickFromLibrary = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()

      if (status !== 'granted') return Alert.alert('Sorry, we need camera roll permissions to make this work!')

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5
      })

      if (!result.canceled) {
        const publicUrl = await handleImageSelected(result.assets[0].uri, 'avatars', 'avatar')
        await supabase.from('profiles').update({ photo_url: publicUrl }).eq('id', session?.user.id)
        await queryClient.invalidateQueries({ queryKey: ['profiles'] })
      }
    } catch (error) {
      if (__DEV__) console.log(error)
      Alert.alert('Opps', 'Something went wrong, try again later')
    }
  }

  const handleAvatarPress = () => {
    Alert.alert(
      'Profile Photo',
      'Choose an option',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Take a photo', onPress: pickFromCamera },
        { text: 'Choose from library', onPress: pickFromLibrary },
      ]
    )
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    await clearDatabase()
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={handleAvatarPress} style={styles.avatarContainer}>
        {user?.photo_url
          ? <Image source={{ uri: user.photo_url }} style={styles.avatar} />
          : <View style={styles.avatarPlaceholder}><Text style={styles.avatarInitial}>+</Text></View>}
      </TouchableOpacity>
      <TextInput
        style={styles.input}
        placeholder='First name'
        value={firstName}
        onChangeText={setFirstName}
      />
      <TextInput
        style={styles.input}
        placeholder='Last name'
        value={lastName}
        onChangeText={setLastName}
      />
      <TouchableOpacity style={styles.saveButton} onPress={() => saveProfile()} disabled={isPending}>
        {isPending ? <ActivityIndicator color='#fff' /> : <Text style={styles.saveText}>Save</Text>}
      </TouchableOpacity>
      <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
        <Text style={styles.signOutText}>Sign out</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

export default ProfileScreen

const styles = StyleSheet.create({
  container: { padding: 24, alignItems: 'center', gap: 16 },
  avatarContainer: { marginBottom: 8 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  avatarPlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#E8E4E0', alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { fontSize: 32, color: '#9E9590' },
  input: { width: '100%', borderWidth: 1, borderColor: '#E8E4E0', padding: 12, borderRadius: 8, fontSize: 15 },
  saveButton: { width: '100%', backgroundColor: '#2D5A4E', padding: 16, borderRadius: 8, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '600' },
  signOutButton: { marginTop: 8 },
  signOutText: { color: '#E24B4A', fontSize: 14 }
})
