import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, type Auth } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  initializeFirestore,
  query,
  setDoc,
  where,
  type Firestore,
} from 'firebase/firestore';
import type { Book, FriendProfile, UserProfile } from '../types/models';
import { DEFAULT_SHELF_CUSTOMIZATION } from '../data/demoData';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

/**
 * Recursively removes all `undefined` properties because Firestore rejects
 * documents containing any `undefined` field value.
 */
function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

async function ensureFirebase(): Promise<{ uid: string; db: Firestore } | null> {
  if (!isFirebaseConfigured()) return null;
  try {
    if (!appInstance) {
      appInstance = initializeApp(firebaseConfig);
      authInstance = getAuth(appInstance);
      dbInstance = initializeFirestore(appInstance, {
        experimentalAutoDetectLongPolling: true,
      });
    }
    if (!authInstance || !dbInstance) return null;

    // Wait for Firebase Auth to restore persisted anonymous session before signing in again
    await authInstance.authStateReady();
    if (!authInstance.currentUser) {
      await signInAnonymously(authInstance);
    }
    const uid = authInstance.currentUser?.uid;
    if (!uid) return null;
    return { uid, db: dbInstance };
  } catch (err) {
    console.error('[ExLibris Firebase] init/auth error:', err);
    return null;
  }
}

/**
 * Syncs the current user's profile, User Code, and books to Firebase Firestore.
 */
export async function syncLibraryToFirebase(
  profile: UserProfile,
  books: Book[]
): Promise<boolean> {
  const ctx = await ensureFirebase();
  if (!ctx) return false;

  try {
    const { uid, db } = ctx;
    const cleanCode = profile.userCode.trim().toUpperCase();

    // 1. Register User Code lookup first so friends can always find this user immediately
    await setDoc(
      doc(db, 'userCodes', cleanCode),
      stripUndefined({
        uid,
        displayName: profile.displayName || 'ExLibris Nutzer',
        updatedAt: new Date().toISOString(),
      }),
      { merge: true }
    );

    // 2. Save user profile & shelf customization
    await setDoc(
      doc(db, 'users', uid),
      stripUndefined({
        uid,
        displayName: profile.displayName || 'ExLibris Nutzer',
        bio: profile.bio || '',
        userCode: cleanCode,
        avatarEmoji: profile.avatarEmoji || '📚',
        avatarColor: profile.avatarColor || '#FFDBCD',
        shelfCustomization: profile.shelfCustomization || DEFAULT_SHELF_CUSTOMIZATION,
        updatedAt: new Date().toISOString(),
      }),
      { merge: true }
    );

    // 3. Save books (explicitly ensure `isPrivate` is always boolean so Firestore query matches)
    for (const book of books.slice(0, 200)) {
      const sanitizedBook = stripUndefined({
        ...book,
        isPrivate: Boolean(book.isPrivate),
      });
      await setDoc(doc(db, 'users', uid, 'books', book.id), sanitizedBook, {
        merge: true,
      });
    }
    return true;
  } catch (err) {
    console.error('[ExLibris Firebase] syncLibrary error:', err);
    return false;
  }
}

export type FriendLookupResult =
  | { status: 'found'; friend: FriendProfile }
  | { status: 'not_found' }
  | { status: 'self' }
  | { status: 'not_configured' }
  | { status: 'error'; message: string };

/**
 * Looks up a friend's profile and public books in Firestore via their User Code (e.g. EXL-7K9M)
 */
export async function lookupFriendByCodeInFirebase(
  rawCode: string
): Promise<FriendLookupResult> {
  if (!isFirebaseConfigured()) {
    return { status: 'not_configured' };
  }

  const ctx = await ensureFirebase();
  if (!ctx) {
    return { status: 'error', message: 'Firebase Auth fehlgeschlagen.' };
  }

  try {
    const code = rawCode.trim().toUpperCase();
    const codeSnap = await getDoc(doc(ctx.db, 'userCodes', code));
    if (!codeSnap.exists()) {
      return { status: 'not_found' };
    }

    const friendUid = codeSnap.data().uid as string | undefined;
    if (!friendUid) {
      return { status: 'not_found' };
    }
    if (friendUid === ctx.uid) {
      return { status: 'self' };
    }

    // Register friendship link so Firestore rules allow reading non-private books
    await setDoc(doc(ctx.db, 'users', friendUid, 'friends', ctx.uid), {
      addedAt: new Date().toISOString(),
    });

    const userSnap = await getDoc(doc(ctx.db, 'users', friendUid));
    if (!userSnap.exists()) {
      return { status: 'not_found' };
    }
    const u = userSnap.data();

    // Must filter by `isPrivate == false` to satisfy Firestore Security Rules!
    const publicBooksQuery = query(
      collection(ctx.db, 'users', friendUid, 'books'),
      where('isPrivate', '==', false)
    );
    const booksSnap = await getDocs(publicBooksQuery);
    const books: Book[] = [];
    booksSnap.forEach((docItem) => {
      books.push(docItem.data() as Book);
    });

    return {
      status: 'found',
      friend: {
        uid: friendUid,
        displayName: (u.displayName as string) || 'ExLibris Nutzer',
        bio: (u.bio as string) || '',
        userCode: code,
        avatarEmoji: (u.avatarEmoji as string) || '📚',
        avatarColor: (u.avatarColor as string) || '#FFDBCD',
        status: 'accepted',
        shelfCustomization: u.shelfCustomization || DEFAULT_SHELF_CUSTOMIZATION,
        books,
      },
    };
  } catch (err) {
    console.error('[ExLibris Firebase] lookupFriend error:', err);
    return {
      status: 'error',
      message: err instanceof Error ? err.message : 'Unbekannter Firebase-Fehler',
    };
  }
}
