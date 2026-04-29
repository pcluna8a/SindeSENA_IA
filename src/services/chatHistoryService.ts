import { collection, addDoc, serverTimestamp, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export interface ChatLog {
  consulta_id: string;
  uid_usuario: string;
  pregunta_texto: string;
  respuesta_generada: string;
  documentos_contexto: string[];
  timestamp: any;
}

const COLLECTION = 'consultas_sindia';

export async function saveChatLog(log: Omit<ChatLog, 'timestamp'>) {
  try {
    await addDoc(collection(db, COLLECTION), {
      ...log,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTION);
  }
}

export async function getChatHistory(uid: string, maxResults: number = 20): Promise<ChatLog[]> {
  try {
    const q = query(
      collection(db, COLLECTION),
      where('uid_usuario', '==', uid),
      orderBy('timestamp', 'desc'),
      limit(maxResults)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as ChatLog);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION);
    return [];
  }
}
