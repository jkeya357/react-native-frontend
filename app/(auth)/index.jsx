import { useSignInMutation } from '@/features/authApiSlice'
import { setCredentials } from '@/store/authSlice/authSlice'
import { useDispatch } from 'react-redux'

import { View, Text, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform, Alert } from 'react-native'
import styles from '@/assets/styles/login.styles'
import { useEffect, useState } from 'react'
import { Image } from 'expo-image'
import {Ionicons} from '@expo/vector-icons'

import i from '@/assets/images/i.png'
import COLORS from '@/constants/colors'
import { Link, useRouter, useSegments } from 'expo-router'

const Login = () => {

  const router = useRouter()
  const dispatch = useDispatch()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const [signIn,{isSuccess,isLoading}] = useSignInMutation()

  const handleLogin = async () => {
    try {
      const {accessToken, user} = await signIn({email,password}).unwrap()
      console.log("accessToken from login:", accessToken)

      // const {accessToken, user} = result

      if (!accessToken) {
        throw new Error("No access token returned from server");
      }

      dispatch(setCredentials({accessToken, user}))

    } catch (error) {
      const message = error?.data?.message || "Login failed"
      Alert.alert('Error', message)
    }
  }

  useEffect(() => {
    if(isSuccess){
      setTimeout(() => router.replace("(tabs)"), 50)
    }
  },[isSuccess, router])

  return (
    <KeyboardAvoidingView style={{flex: 1}} behavior={Platform.OS == "ios" ? "padding" : "height"}>
      <View style={styles.container}>
        
        <View style={styles.topIllustration}>
          <Image
            source={i}
            style={styles.illustrationImage}
            contentFit='contain'
          />
        </View>

        <View style={styles.card}>
          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={COLORS.primary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor={COLORS.placeholderText}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <Ionicons
                name='lock-closed-outline'
                size={20}
                color={COLORS.primary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder='Enter your password'
                placeholderTextColor={COLORS.placeholderText}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />

              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
              >
                <Ionicons
                  name={showPassword ? "eye-outline" : "eye-off-outline"}
                  size={20}
                  color={COLORS.primary}
                />
              </Pressable>
            </View>
          </View>
          <Pressable style={styles.button} onPress={handleLogin} disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color="#fff"/>
            ) : (<Text style={styles.buttonText}>Login</Text>)}
          </Pressable>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account?</Text>
            <Link href="/signup" asChild>
              <Text style={styles.link}>SignUp</Text>
            </Link>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}

export default Login