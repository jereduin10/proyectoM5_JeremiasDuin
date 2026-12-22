import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db, googleProvider } from '../../../shared/services/firebase'
import type { UserProfile } from '../../../shared/types'

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? (snap.data() as UserProfile) : null
}

async function createProfileIfMissing(
  user: User,
  displayName?: string,
): Promise<UserProfile> {
  const existing = await getUserProfile(user.uid)
  if (existing) return existing

  const profile: UserProfile = {
    uid: user.uid,
    email: user.email ?? '',
    displayName: displayName ?? user.displayName ?? '',
    role: 'customer', // todos nacen como customer
    createdAt: Date.now(),
  }
  await setDoc(doc(db, 'users', user.uid), profile)
  return profile
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string,
): Promise<UserProfile> {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(cred.user, { displayName })
  return createProfileIfMissing(cred.user, displayName)
}

export async function loginWithEmail(
  email: string,
  password: string,
): Promise<UserProfile> {
  const cred = await signInWithEmailAndPassword(auth, email, password)
  return createProfileIfMissing(cred.user)
}

export async function loginWithGoogle(): Promise<UserProfile> {
  const cred = await signInWithPopup(auth, googleProvider)
  return createProfileIfMissing(cred.user)
}

export function logout(): Promise<void> {
  return signOut(auth)
}