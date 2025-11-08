import { View, Text, Pressable, Alert } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import React from 'react'

import styles from '@/assets/styles/profile.styles'
import COLORS from '@/constants/colors'

import { logout } from '@/store/authSlice/authSlice'
import { useDispatch } from 'react-redux'

const LogoutButton = () => {

  const dispatchLogout = useDispatch(logout())

  const confirmLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout", [
      {text: "Cancel", style: "cancel"},
      {text: "Logout", onPress: () => dispatchLogout, style: "destructive"}
    ])
  }

  return (
    <Pressable style={styles.logoutButton} onPress={confirmLogout}>
      <Ionicons name='log-out-outline' size={20} color={COLORS.white}/>
      <Text style={styles.logoutText}>Logout</Text>
    </Pressable>
  )
}

export default LogoutButton