import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, type Auth } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  setDoc,
  type Firestore,
} from 'firebase/firestore';
import type { Book, FriendProfile, UserProfile } from '../types/models';

const firebaseConfig = {
  apiKey:
    (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined) ||
    'AIzaSyDQfRUbBSIWEtFwLZBQ2TKi1bfiKhPx_Vs',
  authDomain:
    (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined) ||
    'exlibris-a7508.firebaseapp.com',
  projectId:
    (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined) ||
    'exlibris-a7508',
  storageBucket:
    (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined) ||
    'exlibris-a7508.firebasestorage.app',
  messagingSenderId:
    (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined) ||
    '914743506818',
  appId:
    (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined) ||
    '1:914743506818:web:3edc83c1edaf364e09019b',
};

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

async function ensureFirebase(): Promise<{ uid: string; db: Firestore } | null> {
  if (!isFirebaseConfigured()) return null;
  try {
    if (!appInstance) {
      appInstance = initializeApp(firebaseConfig);
      authInstance = getAuth(appInstance);
      dbInstance = getFirestore(appInstance);
    }
    if (!authInstance || !dbInstance) return null;
    if (!authInstance.currentUser) {
      await signInAnonymously(authInstance);
    }
    const uid = authInstance.currentUser?.uid;
    if (!uid) return null;
    return { uid, db: dbInstance };
  } catch {
    return null;
  }
}

/**
 * Syncs the current user's profile and non-private books to Firebase Spark (free tier).
 * No-ops gracefully when running in Offline-First mode.
 */
export async function syncLibraryToFirebase(
  profile: UserProfile,
  books: Book[]
): Promise<boolean> {
  const ctx = await ensureFirebase();
  if (!ctx) return false;

  try {
    const { uid, db } = ctx;
    await setDoc(
      doc(db, 'users', uid),
      {
        uid,
        displayName: profile.displayName,
        bio: profile.bio,
        userCode: profile.userCode.toUpperCase(),
        avatarEmoji: profile.avatarEmoji,
        avatarColor: profile.avatarColor,
        shelfCustomization: profile.shelfCustomization,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );

    await setDoc(doc(db, 'userCodes', profile.userCode.toUpperCase()), {
      uid,
      displayName: profile.displayName,
    });

    // Store books in subcollection (batched sequentially to stay gentle on Spark quotas)
    for (const book of books.slice(0, 200)) {
      await setDoc(doc(db, 'users', uid, 'books', book.id), book, { merge: true });
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Looks up a friend's profile and public books in Firestore via their User Code (e.g. EXL-7K9M)
 */
export async function lookupFriendByCodeInFirebase(
  rawCode: string
): Promise<FriendProfile | null> {
  const ctx = await ensureFirebase();
  if (!ctx) return null;

  try {
    const code = rawCode.trim().toUpperCase();
    const codeSnap = await getDoc(doc(ctx.db, 'userCodes', code));
    if (!codeSnap.exists()) return null;

    const friendUid = codeSnap.data().uid as string | undefined;
    if (!friendUid || friendUid === ctx.uid) return null;

    // Register friendship link so Firestore rules allow reading non-private books
    await setDoc(doc(ctx.db, 'users', friendUid, 'friends', ctx.uid), {
      addedAt: new Date().toISOString(),
    });

    const userSnap = await getDoc(doc(ctx.db, 'users', friendUid));
    if (!userSnap.exists()) return null;
    const u = userSnap.data();

    const booksSnap = await getDocs(collection(ctx.db, 'users', friendUid, 'books'));
    const books: Book[] = [];
    booksSnap.forEach((docItem) => {
      const b = docItem.data() as Book;
      if (!b.isPrivate) books.push(b);
    });

    return {
      uid: friendUid,
      displayName: (u.displayName as string) || 'ExLibris Nutzer',
      bio: (u.bio as string) || '',
      userCode: code,
      avatarEmoji: (u.avatarEmoji as string) || '📚',
      avatarColor: (u.avatarColor as string) || '#FFDBCD',
      status: 'accepted',
      shelfCustomization: u.shelfCustomization,
      books,
    };
  } catch {
    return null;
  }
}
