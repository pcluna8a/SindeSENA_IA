import { doc, getDoc, setDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export interface UserProfile {
  uid: string;
  nombres_completos: string;
  correo_institucional: string;
  rol: 'INSTRUCTOR' | 'ADMINISTRATIVO' | 'APRENDIZ' | 'CONTRATISTA';
  area_tematica?: string;
  centro_formacion?: string;
  regional?: string;
  afiliado_active: boolean;
  fecha_registro: any;
}

const COLLECTION = 'usuarios_app';

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const docRef = doc(db, COLLECTION, uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${COLLECTION}/${uid}`);
    return null;
  }
}

export async function createUserProfile(profile: Omit<UserProfile, 'fecha_registro'>) {
  try {
    const docRef = doc(db, COLLECTION, profile.uid);
    await setDoc(docRef, {
      ...profile,
      fecha_registro: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COLLECTION}/${profile.uid}`);
  }
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>) {
  try {
    const docRef = doc(db, COLLECTION, uid);
    await updateDoc(docRef, data);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION}/${uid}`);
  }
}
