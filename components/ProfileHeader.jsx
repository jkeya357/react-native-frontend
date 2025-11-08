import { View, Text } from 'react-native'
import React from 'react'

import { Image } from 'expo-image'
import styles from '@/assets/styles/profile.styles'
import { formatMemberSince } from '@/lib/utils'

import { selectCurrentUser } from '@/store/authSlice/authSlice'
import { useSelector } from 'react-redux'

const ProfileHeader = () => {

  const user = useSelector(selectCurrentUser)

  console.log("user object in profile header: ",user)

  return (
    <View style={styles.profileHeader}>
      <Image source={{ uri: user.profileImage }} style={styles.profileImage} />

      <View style={styles.profileInfo}>
        <Text style={styles.username}>{user.username}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.memberSince}>🗓️ Joined {formatMemberSince(user.createdAt)}</Text>
      </View>
    </View>
  )
}

export default ProfileHeader