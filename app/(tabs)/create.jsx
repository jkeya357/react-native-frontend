import { View, Text, KeyboardAvoidingView, Platform, ScrollView, TextInput, Pressable, Alert, Image, ActivityIndicator } from 'react-native'
import {useState} from 'react'
import { useRouter } from 'expo-router';
import styles from '@/assets/styles/create.styles';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '@/constants/colors';

import * as ImagePicker from "expo-image-picker"
import * as FileSystem from "expo-file-system"

import { useCreateBooksMutation } from '@/features/booksApiSlice';
import { selectCurrentUser } from '@/store/authSlice/authSlice';
import { useSelector } from 'react-redux';

const Create = () => {

  const user = useSelector(selectCurrentUser)

  console.log("in create", user)

  // const router = useRouter()

  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [rating, setRating] = useState(3);
  const [image, setImage] = useState(null); // to display the selected image
  const [imageBase64, setImageBase64] = useState(null);
  const [loading, setLoading] = useState(false);

  

  const [createBook, {isSuccess, isError}] = useCreateBooksMutation()

  const pickImage = async () => {
    try {
      if(Platform.OS !== "web"){
        const {status} = await ImagePicker.requestMediaLibraryPermissionsAsync()
        if(status !== "granted"){
          Alert.alert("Permission Denied", "camera permission required to upload an image")
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: true,
        aspect: [4,3],
        quality: 0.5,
        base64: true
      })

      if(!result.canceled){
        setImage(result.assets[0].uri)

        if(result.assets[0].base64){
          const base64WithPrefix = `data:image/jpeg;base64,${result.assets[0].base64}`
          setImageBase64(base64WithPrefix)
        }else{
          const base64 = await FileSystem.readAsStringAsync(result.assets[0].uri, {
            encoding: FileSystem.EncodingType.Base64,
          })
          const base64WithPrefix = `data:image/jpeg;base64,${base64}`;
          setImageBase64(base64WithPrefix)
        }  
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "There was a problem selecting your image");
    }
  }

  const handleSubmit = async () => {
    if(!title || !caption || !imageBase64 || !rating){
      Alert.alert("Error", "Please fill in all fields")
      return
    }

    try {

      setLoading(true)

      const uriParts = image.split(".");
      const fileType = uriParts[uriParts.length - 1];
      const imageType = fileType ? `image/${fileType.toLowerCase()}` : "image/jpeg";

      const imageDataUrl = imageBase64

      const sentData = await createBook({title, caption, image:imageDataUrl, rating, user:user.id}).unwrap()

      console.log("sent data:", sentData)

      Alert.alert("Sucess 🎉", "Your book recommendation has been posted")

      setTitle("")
      setCaption("")
      setRating(0)
      setImage(null)
      setImageBase64(null)
      // router.push("/")
    } catch (error) {
        console.log("Error creating book:", error)
        if(error?.status === 403){
          Alert.alert("Session expired", "Please login again")
        }
          else{
            Alert.alert("Error ❌", error?.message || error?.data?.message || "Something went wrong")
          }
    }finally{
      setLoading(false)
    }
  }

  const renderRatingPicker = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Pressable key={i} onPress={() => setRating(i)} style={styles.starButton}>
          <Ionicons
            name={i <= rating ? "star" : "star-outline"}
            size={32}
            color={i <= rating ? "#f4b400" : COLORS.textSecondary}
          />
        </Pressable>
      );
    }
    return <View style={styles.ratingContainer}>{stars}</View>
  }

  return (
    <KeyboardAvoidingView
      style={{flex: 1}}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.container} style={styles.scrollViewStyle}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Add Book Recommendation</Text>
            <Text style={styles.subtitle}>Share your favorite reads with others</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Book Title</Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name='book-outline'
                  size={20}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}

                />
                <TextInput
                  style={styles.input}
                  placeholder='Enter book title'
                  placeholderTextColor={COLORS.placeholderText}
                  value={title}
                  onChangeText={setTitle}
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Your Rating</Text>
              {renderRatingPicker()}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Book Image</Text>
              <Pressable style={styles.imagePicker} onPress={pickImage}>
                {image ? (
                  <Image source={{ uri: image }} style={styles.previewImage} />
                ) : (
                  <View style={styles.placeholderContainer}>
                    <Ionicons name="image-outline" size={40} color={COLORS.textSecondary} />
                    <Text style={styles.placeholderText}>Tap to select image</Text>
                  </View>
                )}
              </Pressable>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Caption</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Write your review or thoughts about this book..."
                placeholderTextColor={COLORS.placeholderText}
                value={caption}
                onChangeText={setCaption}
                multiline
              />
            </View>

            <Pressable style={styles.button} onPress={handleSubmit} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Ionicons
                    name="cloud-upload-outline"
                    size={20}
                    color={COLORS.white}
                    style={styles.buttonIcon}
                  />
                  <Text style={styles.buttonText}>Share</Text>
                </>
              )}
            </Pressable>

          </View>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export default Create