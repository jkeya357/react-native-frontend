import { createSlice } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";

const authSlice = createSlice({
  name: 'auth',
  initialState: {token:null, user:null},
  reducers:{
    setCredentials:(state,action) => {
      const {accessToken, user} = action.payload
      state.token = accessToken
      state.user = user

      AsyncStorage.setItem("authToken", accessToken)
    },
    logout:(state) =>{
      state.token = null
      state.user = null
    }
  }
})

export const {setCredentials,logout} = authSlice.actions

export default authSlice.reducer

export const selectCurrentToken = (state) => state.auth.token
export const selectCurrentUser = (state) => state.auth.user