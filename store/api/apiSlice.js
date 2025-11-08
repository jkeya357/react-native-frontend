import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { selectCurrentToken } from "../authSlice/authSlice";

const setAuthorizationToken = fetchBaseQuery({
  baseUrl: "https://react-native-back.onrender.com/api",
  credentials: 'include',
  prepareHeaders: (headers, {getState}) => {

    const accessToken = selectCurrentToken(getState())

    console.log("Accesstoken stored (apiSlice):", accessToken)

    if(accessToken){
      headers.set("Authorization", `Bearer ${accessToken}`)
    }

    console.log("Accesstoken stored (apiSlice)/authorization:", accessToken)

    return headers
  }
})

const apiSlice = createApi({
  baseQuery: setAuthorizationToken,
  tagTypes: ["Books"],
  endpoints: (builder) => ({})
})

export default apiSlice