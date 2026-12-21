import AsyncStorage from '@react-native-async-storage/async-storage';
import { createUserWithEmailAndPassword, deleteUser, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';

const HAS_USED_AUTH_KEY = 'gezi-rehberi-has-used-auth-v1';

export type UserProfile = {
  firstName: string;
  lastName: string;
  email: string;
  age: number;
  city: string;
};

function requireFirebaseConfig() {
  if (!isFirebaseConfigured) throw new Error('Firebase henüz bağlanmamış. Proje ayarlarını .env dosyasına ekle.');
}

function getFirebaseServices() {
  requireFirebaseConfig();
  if (!auth || !db) throw new Error('Firebase başlatılamadı. .env ayarlarını kontrol et.');
  return { auth, db };
}

export function getAuthErrorMessage(error: unknown) {
  const code = (error as { code?: string } | null)?.code;
  switch (code) {
    case 'auth/email-already-in-use': return 'Bu e-posta ile zaten hesap açılmış. Giriş yapabilirsin.';
    case 'auth/invalid-email': return 'E-posta adresini kontrol et.';
    case 'auth/weak-password': return 'Şifre en az 6 karakter olmalı.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found': return 'E-posta veya şifre hatalı.';
    case 'auth/network-request-failed': return 'İnternet bağlantını kontrol edip tekrar dene.';
    case 'permission-denied': return 'Firestore kuralları bu isteğe izin vermedi. firestore.rules dosyasını Firebase’e yayımla.';
    default: return error instanceof Error ? error.message : 'İşlem tamamlanamadı. Tekrar dene.';
  }
}

export async function getStartupDestination() {
  if (!isFirebaseConfigured) return '/welcome';
  const firebaseAuth = auth;
  if (!firebaseAuth) return '/welcome';
  await firebaseAuth.authStateReady();
  if (firebaseAuth.currentUser) {
    const developer = await isDeveloperAccount(firebaseAuth.currentUser.uid).catch(() => false);
    return developer ? '/developer' : '/(tabs)/home';
  }
  const hasUsedAuth = await AsyncStorage.getItem(HAS_USED_AUTH_KEY);
  return hasUsedAuth === 'true' ? '/login' : '/welcome';
}

export async function registerUser(profile: UserProfile, password: string) {
  const { auth: firebaseAuth, db: firestore } = getFirebaseServices();
  const email = profile.email.trim().toLocaleLowerCase('en-US');
  const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
  try {
    await setDoc(doc(firestore, 'users', credential.user.uid), {
      firstName: profile.firstName,
      lastName: profile.lastName,
      email,
      age: profile.age,
      city: profile.city,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    await deleteUser(credential.user).catch(() => undefined);
    throw error;
  }
  await AsyncStorage.setItem(HAS_USED_AUTH_KEY, 'true');
}

export async function loginUser(emailInput: string, password: string) {
  const { auth: firebaseAuth } = getFirebaseServices();
  const email = emailInput.trim().toLocaleLowerCase('en-US');
  const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
  if (await isDeveloperAccount(credential.user.uid)) {
    await signOut(firebaseAuth);
    throw new Error('Bu geliştirici hesabı. Geliştirici girişi bağlantısını kullan.');
  }
  await AsyncStorage.setItem(HAS_USED_AUTH_KEY, 'true');
}

export async function loginDeveloper(emailInput: string, password: string) {
  const { auth: firebaseAuth } = getFirebaseServices();
  const email = emailInput.trim().toLocaleLowerCase('en-US');
  const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
  if (!(await isDeveloperAccount(credential.user.uid))) {
    await signOut(firebaseAuth);
    throw new Error('Bu hesaba geliştirici yetkisi tanımlanmamış.');
  }
  await AsyncStorage.setItem(HAS_USED_AUTH_KEY, 'true');
}

async function isDeveloperAccount(uid: string) {
  if (!db) return false;
  const developer = await getDoc(doc(db, 'developerAccounts', uid));
  return developer.exists() && developer.data().active === true;
}

export async function getCurrentDeveloperEmail() {
  if (!auth?.currentUser) return null;
  const user = auth.currentUser;
  return (await isDeveloperAccount(user.uid)) ? user.email : null;
}

export async function getCurrentProfile(): Promise<UserProfile | null> {
  if (!isFirebaseConfigured || !auth || !db) return null;
  const user = auth.currentUser;
  if (!user) return null;
  const snapshot = await getDoc(doc(db, 'users', user.uid));
  if (snapshot.exists()) return snapshot.data() as UserProfile;
  return {
    firstName: user.displayName?.split(' ')[0] ?? 'Kullanıcı',
    lastName: user.displayName?.split(' ').slice(1).join(' ') ?? '',
    email: user.email ?? '',
    age: 0,
    city: '',
  };
}

export async function logoutUser() {
  const { auth: firebaseAuth } = getFirebaseServices();
  await signOut(firebaseAuth);
  await AsyncStorage.setItem(HAS_USED_AUTH_KEY, 'true');
}
