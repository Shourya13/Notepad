import { useEffect, useRef } from 'react';
import { useShareIntentContext } from 'expo-share-intent';

export type SharedLink = {
  url: string;
  // Any text that came with the link (e.g. a post title), used to pre-fill the description.
  note: string;
};

const URL_PATTERN = /https?:\/\/[^\s<>"']+/i;
const TRAILING_PUNCTUATION = /[)\].,;!?]+$/;

// Other apps share either a bare link or "some text https://link". Pull out the
// first link and keep the remaining text as a suggested description.
export const parseSharedText = (raw: string | null | undefined): SharedLink | null => {
  const text = raw?.trim();
  if (!text) {
    return null;
  }
  const match = text.match(URL_PATTERN);
  if (!match) {
    return null;
  }
  const url = match[0].replace(TRAILING_PUNCTUATION, '');
  const note = text.replace(match[0], ' ').replace(/\s+/g, ' ').trim();
  return { url, note };
};

// Calls `onSharedLink` once for every link shared into the app (cold start or
// while running), then clears the intent so it isn't handled twice.
export function useSharedLink(enabled: boolean, onSharedLink: (link: SharedLink) => void) {
  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntentContext();
  const handlerRef = useRef(onSharedLink);

  useEffect(() => {
    handlerRef.current = onSharedLink;
  });

  useEffect(() => {
    if (!enabled || !hasShareIntent) {
      return;
    }
    const link = parseSharedText(shareIntent.webUrl ?? shareIntent.text);
    if (link) {
      handlerRef.current(link);
    }
    resetShareIntent();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- resetShareIntent is recreated every render
  }, [enabled, hasShareIntent, shareIntent]);
}
