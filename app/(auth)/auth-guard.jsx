import { useEffect } from "react";
import { useRouter, useSegments, useRootNavigationState } from "expo-router";
import { useSelector } from "react-redux";
import { selectCurrentToken } from "@/store/authSlice/authSlice";

export default function AuthGuard({children}) {
  const router = useRouter();
  const segments = useSegments();
  const accessToken = useSelector(selectCurrentToken);
  const navigateState = useRootNavigationState()

  useEffect(() => {
    if (!navigateState?.key || segments.length === 0) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!accessToken && !inAuthGroup) {
      router.replace("/(auth)");
    }else if(accessToken && inAuthGroup){
      console.log("redirectin in auth-guard")
      router.replace("/(tabs)")
    }
  }, [accessToken, segments, navigateState]);

  return <>{children}</>
}
