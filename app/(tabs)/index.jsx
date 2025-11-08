import { View, Text, Pressable, FlatList, ActivityIndicator, RefreshControl } from 'react-native'
import { useEffect, useState } from 'react'

import styles from '@/assets/styles/home.styles'
import COLORS from '@/constants/colors'

import { useGetBooksQuery } from '@/features/booksApiSlice'
import { selectAllBooks } from '@/features/booksApiSlice'
import { selectCurrentToken } from '@/store/authSlice/authSlice'
import { selectCurrentUser } from '@/store/authSlice/authSlice'
import { useSelector } from 'react-redux'
import { Image } from 'expo-image'
import { Ionicons } from '@expo/vector-icons'

import { formatPublishDate } from '@/lib/utils'
import Loader from '@/components/Loader'

const Home = () => {

  const [books, setBooks] = useState([])
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const {data: booksData, isError, isLoading} = useGetBooksQuery(page)
 
  // const booksData = useSelector(selectAllBooks)

  console.log("data coming from db:", booksData)

  useEffect(() => {

    if(!booksData?.books) return

    if(booksData?.books?.length){
      if(page === 1){
        setBooks(booksData.books)
      }else{
        setBooks((prev) => {
          const newBooks = booksData.books.filter(
            (newBook) => !prev.some((b) => b._id === newBook._id)
          )
          return [...prev, ...newBooks]
        })
      } 
    }

    setHasMore(booksData.currentPage <booksData.totalBooks)
  },[booksData])

  const handleLoadMore = async () => {
    if (!isLoading && hasMore && !refreshing) {
      setPage(prev => prev + 1)
    }
  }

  const renderItem = ({item}) => (
    <View style={styles.bookCard}>
      <View style={styles.bookHeader}>
        <View style={styles.userInfo}>
          <Image source={{uri: item.user.profileImage}} style={styles.avatar}/>
          <Text style={styles.username}>{item.user.username}</Text>
        </View>
      </View>

      <View style={styles.bookImageContainer}>
        <Image source={item.image} style={styles.bookImage} contentFit='cover'/>
      </View>

      <View style={styles.bookDetails}>
        <Text style={styles.bookTitle}>{item.title}</Text>
        <View style={styles.ratingContainer}>{renderRatingStars(item.rating)}</View>
        <Text style={styles.caption}>{item.caption}</Text>
        <Text style={styles.date}>Shared on {formatPublishDate(item.createdAt)}</Text>
      </View>
    </View>
  )

  const renderRatingStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? "star" : "star-outline"}
          size={16}
          color={i <= rating ? "#f4b400" : COLORS.textSecondary}
          style={{ marginRight: 2 }}
        />
      );
    }
    return stars;
  }

  if(isLoading) return <Loader/>
  

  return (
    <View style={styles.container}>
      <FlatList
        data={booksData?.books}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => setBooks(1, true)} 
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}

        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>BookWorm🐛</Text>
            <Text style={styles.headerSubtitle}>Discover great reads from the community 👇🏽</Text>
          </View>
        }

        ListFooterComponent={
          hasMore && books?.length > 0 ?(
            <ActivityIndicator style={styles.footerLoader} size="small" color={COLORS.primary}/>
          ) : null
        }

        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name='book-outline' size={60} color={COLORS.textSecondary}/>
            <Text style={styles.emptyText}>No recommendations yet</Text>
            <Text style={styles.emptySubtext}>Be the first to share a book !</Text>
          </View>
        }
      />

      
    </View>
  )
}

export default Home