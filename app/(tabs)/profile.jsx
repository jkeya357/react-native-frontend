import { View, Text, FlatList, Pressable, RefreshControl, Alert, ActivityIndicator } from 'react-native'
import { useGetRecommendedQuery } from '@/features/booksApiSlice'
import { useDeleteBookMutation } from '@/features/booksApiSlice'
import { useEffect, useState } from 'react'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

import COLORS from '@/constants/colors'
import Loader from '@/components/Loader'

import styles from '@/assets/styles/profile.styles'
import ProfileHeader from '@/components/ProfileHeader'
import LogoutButton from '@/components/LogoutButton'
import { Image } from 'expo-image'

const profile = () => {

  const {data:booksData, isLoading: isBooksLoading} = useGetRecommendedQuery()
  const [deleteBook, {isSuccess: isDeleteSuccess, isError}] = useDeleteBookMutation()

  const [refreshing, setRefreshing] = useState(false)
  const [deleteBookId, setDeleteBookId] = useState('')

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve,ms))

  console.log("Books data in profile", booksData)

    const confirmDelete = async (bookId) => {
      console.log("bookId in profile",bookId)
      Alert.alert("Delete Recommendation", "Are you sure you want to delete this recommendation?", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteBook(bookId) },
      ]);

      setDeleteBookId(bookId)

      try {
        await deleteBook(bookId).unwrap()
      } catch (error) {
        console.log("Error deleting the book", error)
        Alert.alert("Error", "failed to delete book")
      }
    
    };

    useEffect(() => {
      if(isDeleteSuccess){
        return Alert.alert("Success 🎉", "Book deleted successfully")
      }else if(isError){
        return Alert.alert("Error", "error deleting the book")
      }
    },[isDeleteSuccess, isError])

  const renderBookItem = ({item}) => (
    <View style={styles.bookItem}>
      <Image source={item.image} style={styles.bookImage}/>
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle}>{item.title}</Text>
        <View style={styles.ratingContainer}>{renderRatingStars(item.rating)}</View>
      </View>
      <View>
        <Text style={styles.bookCaption} numberOfLines={2}>
          {item.caption}
        </Text>
        <Text style={styles.bookDate}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>

      <Pressable onPress={() => confirmDelete(item._id)} style={styles.deleteButton}>
        {deleteBookId === item._id ? (
          <ActivityIndicator size="small" color={COLORS.primary}/>
        ):(
          <Ionicons name='trash-outline' size={20} color={COLORS.primary}/>
        )}
      </Pressable>
    </View>
  )

  const renderRatingStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? "star" : "star-outline"}
          size={14}
          color={i <= rating ? "#f4b400" : COLORS.textSecondary}
          style={{ marginRight: 2 }}
        />
      );
    }
    return stars;
  }

  const handleRefresh = async () => {
    setRefreshing(true);
    await sleep(500);
    await booksData.books;
    setRefreshing(false);
  };

  if (isBooksLoading && !refreshing) return <Loader />;


  return (

    <View style={styles.container}>

      
      <ProfileHeader/>
      <LogoutButton/>

      <View style={styles.booksHeader}>
        <Text style={styles.bookTitle}>Your Recommendations 📚</Text>
        <Text style={styles.booksCount}>{booksData?.books.length} books</Text>
      </View>

      <FlatList
        data={booksData?.books}
        renderItem={renderBookItem}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.booksList}

        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="book-outline" size={50} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>No recommendations yet</Text>
            <Pressable style={styles.addButton} onPress={() => router.push("/create")}>
              <Text style={styles.addButtonText}>Add Your First Book</Text>
            </Pressable>
          </View>
        }
      >

      </FlatList>
    </View>
  )
}

export default profile