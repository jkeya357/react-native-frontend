import { SplashScreen, Stack, useRouter, useSegments} from "expo-router";
import {useFonts} from "expo-font"
import { SafeAreaProvider } from "react-native-safe-area-context";
import SafeScreen from "@/components/SafeScreen";
import { StatusBar } from "expo-status-bar";
import {Provider} from "react-redux"
import { store, persistor } from "@/store/authStore";
import { PersistGate } from "redux-persist/integration/react";
import { selectCurrentToken } from "@/store/authSlice/authSlice";
import { selectCurrentUser } from "@/store/authSlice/authSlice";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { ActivityIndicator } from "react-native";

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {

  function AuthRedirect() {
    const segments = useSegments();
    const router = useRouter();
    const token = useSelector(selectCurrentToken);
    const user = useSelector(selectCurrentUser);
    const [isMounted, setIsMounted] = useState(false)

    const [fontsLoaded] = useFonts({
      "JetBrainsMono-Medium": require("../assets/fonts/JetBrainsMono-Medium.ttf")
    })

    useEffect(() => {
      if(fontsLoaded) SplashScreen.hideAsync()
    }, [fontsLoaded])

    useEffect(() => {
      setIsMounted(true)
    })

    useEffect(() => {

      if(!isMounted || segments.length === 0) return

      const inAuthScreen = segments[0] === "(auth)";
      const isSignedIn = user && token;

      if (!isSignedIn && !inAuthScreen) {
        router.replace("/(auth)");
      } else if (isSignedIn && inAuthScreen) {
        router.replace("/(tabs)");
      }
    }, [user, token, segments]);

    return (
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
      </Stack>
    );
  }

  return (
    <Provider store={store}>
      <SafeAreaProvider>
          <SafeScreen>
            <PersistGate loading={<ActivityIndicator size={"large"}/>} persistor={persistor}>
              <AuthRedirect/>
            </PersistGate>
        </SafeScreen>
        <StatusBar style="dark"/>
      </SafeAreaProvider>
    </Provider>
  );
}
