import {configureStore, combineReducers} from "@reduxjs/toolkit"
import apiSlice from "./api/apiSlice"
import authReducer from "@/store/authSlice/authSlice"
import {persistStore, persistReducer} from "redux-persist"
import AsyncStorage from "@react-native-async-storage/async-storage"

const persistConfig = {
  key: "root",
  storage: AsyncStorage,
  whitelist: ["auth"],
}

const rootReducer = combineReducers({
  [apiSlice.reducerPath]: apiSlice.reducer,
  auth: authReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer:persistedReducer,
  middleware: getDefaulMiddleware =>
    getDefaulMiddleware({
      serializableCheck: false
    }).concat(apiSlice.middleware)
})

export const persistor = persistStore(store)
