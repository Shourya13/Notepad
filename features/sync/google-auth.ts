import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { GOOGLE_SCOPES, getGoogleAuthConfig, getNativeRedirectUri } from './google-config';
import { GoogleSession, clearSession, loadSession, saveSession } from './token-storage';

// Closes the sign-in popup on web once Google redirects back to the app.
WebBrowser.maybeCompleteAuthSession();

const discovery: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

const USERINFO_URL = 'https://openidconnect.googleapis.com/v1/userinfo';
const EXPIRY_MARGIN_MS = 60_000;

// Google itself ended the sign-in (revoked access, or a refresh token that aged out).
const GOOGLE_ENDED_SESSION =
  'Google ended this sign-in, so you need to sign in again. If this keeps happening about once a week, ' +
  'open Google Cloud Console > Google Auth Platform > Audience and set the publishing status to ' +
  '"In production": refresh tokens of apps in "Testing" expire after 7 days.';

export class SessionExpiredError extends Error {
  constructor(message = 'Your Google session expired. Please sign in again.') {
    super(message);
    this.name = 'SessionExpiredError';
  }
}

const requireConfig = () => {
  const config = getGoogleAuthConfig();
  if (!config.available) {
    throw new Error(config.reason);
  }
  return config;
};

const fetchEmail = async (accessToken: string): Promise<string | undefined> => {
  try {
    const response = await fetch(USERINFO_URL, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) {
      return undefined;
    }
    const profile = (await response.json()) as { email?: string };
    return profile.email;
  } catch {
    return undefined;
  }
};

// Resolves to null when the user closes the sign-in window.
export async function signInWithGoogle(): Promise<GoogleSession | null> {
  const { clientId } = requireConfig();
  const isWeb = Platform.OS === 'web';
  const redirectUri = isWeb ? AuthSession.makeRedirectUri() : getNativeRedirectUri();

  // Installed apps use the code flow with PKCE (and get a refresh token); web
  // has no client secret, so it uses the implicit flow with a 1h access token.
  const request = new AuthSession.AuthRequest({
    clientId,
    redirectUri,
    scopes: GOOGLE_SCOPES,
    responseType: isWeb ? AuthSession.ResponseType.Token : AuthSession.ResponseType.Code,
    usePKCE: !isWeb,
    prompt: isWeb ? AuthSession.Prompt.SelectAccount : undefined,
    extraParams: isWeb ? {} : { access_type: 'offline', prompt: 'select_account consent' },
  });

  const result = await request.promptAsync(discovery);
  if (result.type === 'cancel' || result.type === 'dismiss' || result.type === 'locked') {
    return null;
  }
  if (result.type !== 'success') {
    const message = result.type === 'error' ? result.error?.message : undefined;
    throw new Error(message ?? 'Google sign-in failed.');
  }

  let accessToken: string;
  let refreshToken: string | undefined;
  let expiresInSeconds: number;

  if (isWeb) {
    accessToken = result.params.access_token;
    expiresInSeconds = Number(result.params.expires_in) || 3600;
  } else {
    const tokens = await AuthSession.exchangeCodeAsync(
      {
        clientId,
        code: result.params.code,
        redirectUri,
        extraParams: { code_verifier: request.codeVerifier ?? '' },
      },
      discovery,
    );
    accessToken = tokens.accessToken;
    refreshToken = tokens.refreshToken;
    expiresInSeconds = tokens.expiresIn ?? 3600;
  }

  if (!accessToken) {
    throw new Error('Google did not return an access token.');
  }

  const session: GoogleSession = {
    accessToken,
    refreshToken,
    expiresAt: Date.now() + expiresInSeconds * 1000,
    email: await fetchEmail(accessToken),
  };
  await saveSession(session);
  return session;
}

let refreshInFlight: Promise<GoogleSession> | null = null;

const refreshSession = (session: GoogleSession): Promise<GoogleSession> => {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = (async () => {
    if (!session.refreshToken) {
      await clearSession();
      throw new SessionExpiredError();
    }
    try {
      const { clientId } = requireConfig();
      const tokens = await AuthSession.refreshAsync(
        { clientId, refreshToken: session.refreshToken },
        discovery,
      );
      const next: GoogleSession = {
        ...session,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken ?? session.refreshToken,
        expiresAt: Date.now() + (tokens.expiresIn ?? 3600) * 1000,
      };
      await saveSession(next);
      return next;
    } catch (error) {
      if (error instanceof AuthSession.TokenError) {
        // Only invalid_grant means the refresh token is gone for good. Anything else
        // (server_error, temporarily_unavailable...) is Google having a bad moment, so
        // the session is kept and the next sync tries again.
        if (error.code === 'invalid_grant') {
          await clearSession();
          throw new SessionExpiredError(GOOGLE_ENDED_SESSION);
        }
        throw new Error(`Google could not refresh your sign-in (${error.code}). It will try again.`);
      }
      throw error;
    }
  })().finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight;
};

export async function getAccessToken(forceRefresh = false): Promise<string> {
  const session = await loadSession();
  if (!session) {
    throw new SessionExpiredError('Not signed in to Google.');
  }
  if (!forceRefresh && session.expiresAt - EXPIRY_MARGIN_MS > Date.now()) {
    return session.accessToken;
  }
  return (await refreshSession(session)).accessToken;
}

export async function signOutOfGoogle(): Promise<void> {
  const session = await loadSession();
  if (session) {
    try {
      await AuthSession.revokeAsync(
        { token: session.refreshToken ?? session.accessToken },
        discovery,
      );
    } catch {
      // Revocation is best-effort; the local session is cleared regardless.
    }
  }
  await clearSession();
}
