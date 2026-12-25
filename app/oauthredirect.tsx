import { useRouter } from 'expo-router';
import { useEffect } from 'react';

// Android delivers the Google sign-in redirect (`<package>:/oauthredirect`) as a
// deep link. The auth session consumes it; this route only keeps the router from
// showing "unmatched route" and returns to the previous screen.
export default function OAuthRedirectScreen() {
  const router = useRouter();

  useEffect(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }, [router]);

  return null;
}
