import apiSlice from "@/store/api/apiSlice";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createEntityAdapter, createSelector } from "@reduxjs/toolkit";

// const bookEntity = createEntityAdapter({})
// const initialState = bookEntity.getInitialState()

const bookApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    getBooks: builder.query({
      query: (page = 1) => `/books?page=${page}&limit=5`,
      // transformResponse: (responseData) => {
      //   return bookEntity.setAll(initialState, responseData.books)
      // },
      transformResponse: (responseData) => responseData,
      providesTags: (result) => {
        if(result?.ids){
          return[
            {type: "Books", id: "LIST"},
            ... result.ids.map(id => ({type: "Books", id}))
          ]
        }else return [{type: "Books", id: "LIST"}]
      }
    }),
    createBooks: builder.mutation({
      query: (bookDetails) => ({
        url: "/books",
        method: "POST",
        body: {...bookDetails}
      }),
      invalidatesTags:[{type: "Books", id: "LIST"}]
    }),
    deleteBook: builder.mutation({
      query: ({_id}) => ({
        url: `/books/${_id}`,
        method: "DELETE"
      }),
      invalidatesTags: (arg) => [
        {type: 'Books', id:arg._id},
        {type: 'Books', id: 'LIST'}
      ]
    }),
    getRecommended: builder.query({
      query: () => ({
        url: "books/userId",
        method: "GET",
        headers: {
          Authorization: `Bearer ${AsyncStorage.getItem('authToken')}`
        }
      }),
      providesTags: (result) => {
        if(result?.ids){
          return[
            {type: "Books", id: "LIST"},
            ...result.ids.map((id) => ({type: "Books", id}))
          ]
        }else return [{type: "Books", id: "LIST"}]
      }
    })
  })
})

export const {useGetBooksQuery, useCreateBooksMutation, useDeleteBookMutation, useGetRecommendedQuery} = bookApiSlice

// export const selectBooksResult = bookApiSlice.endpoints.getBooks.select()

// const selectBooksData = createSelector(
//   selectBooksResult,
//   booksResult => booksResult.data
// )

// export const {
//   selectAll: selectAllBooks
// } = bookEntity.getSelectors(state => selectBooksData(state) ?? initialState)