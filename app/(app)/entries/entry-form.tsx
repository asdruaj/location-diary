import { useAuth } from '@/hooks/useAuth'
import { insertEntry } from '@/lib/sqlite/queries'
import { useQueryClient } from '@tanstack/react-query'
import { File, Paths } from 'expo-file-system'
import * as ImagePicker from 'expo-image-picker'
import * as Location from 'expo-location'
import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { Alert, Image, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import uuid from 'react-native-uuid'

const EntryForm = () => {
  const queryClient = useQueryClient()
  const [location, setLocation] = useState<Location.LocationObject | null>(null)
  const [photo, setPhoto] = useState<string | undefined | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const { session } = useAuth()

  useEffect(() => {
    async function getCurrentLocation () {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert('Permission to access location was denied')
        return
      }

      const location = await Location.getCurrentPositionAsync({})
      setLocation(location)
    }

    getCurrentLocation()
  }, [])

  // IMAGE PICKER CONFIG FROM CAMERA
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
        const localUri = savePhotoLocally(result.assets[0].uri)
        setPhoto(localUri)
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
        const localUri = savePhotoLocally(result.assets[0].uri)
        setPhoto(localUri)
      }
    } catch (error) {
      if (__DEV__) console.log(error)
      Alert.alert('Opps', 'Something went wrong, try again later')
    }
  }

  // HANDLE IMAGE PRESS

  const handleImagePress = () => {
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

  // Save photo locally
  const savePhotoLocally = (uri:string) => {
    try {
      const timestamp = new Date()
      const extension = uri.split('.').pop()

      const source = new File(uri)
      const destination = new File(Paths.document, `${timestamp}.${extension}`)
      source.copy(destination)

      return destination.uri
    } catch (error) {
      console.log(error)
    }
  }

  // SUBMIT

  const submitHandler = async () => {
    if (!session) return

    const id = uuid.v4() as string
    const now = new Date().toISOString()

    const payload = {
      id,
      user_id: session?.user.id,
      title,
      description,
      photo_uri: photo ?? null,
      photo_url: null,
      latitude: location?.coords.latitude ?? 0,
      longitude: location?.coords.longitude ?? 0,
      date: now,
      created_at: now,
    }

    const synQueuePayload = {
      id: uuid.v4() as string,
      record_id: id,
      table_name: 'entries',
      operation: 'INSERT',
      payload: { id, title, description, user_id: session?.user.id, photo_uri: photo ?? null, photo_url: null, latitude: location?.coords.latitude ?? 0, longitude: location?.coords.longitude ?? 0, date: now, created_at: now },
      retry_count: 0,
      synced_at: null,
      created_at: now,
    }

    await insertEntry(payload, synQueuePayload)
    router.back()
    await queryClient.invalidateQueries({ queryKey: ['entries'] })
  }

  return (
    <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
      <View style={styles.container}>
        <TextInput
          placeholder='Title'
          value={title}
          onChangeText={setTitle}
          style={styles.input}
        />
        <TextInput
          placeholder='Description'
          value={description}
          onChangeText={setDescription}
          style={styles.input}
          multiline
        />
        <TouchableOpacity onPress={handleImagePress}>
          <Text>{photo ? 'Change Photo' : 'Add Photo'}</Text>
        </TouchableOpacity>
        {photo && <Image source={{ uri: photo }} style={styles.preview} />}
        <Text onPress={submitHandler}>Save Entry</Text>
      </View>
    </TouchableWithoutFeedback>

  )
}

export default EntryForm

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 8 },
  preview: { width: '100%', height: 200, borderRadius: 8 },
})
