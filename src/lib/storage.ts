import type { Registro } from './tipos';

const DB_NOMBRE = 'CierreBodegasDB';
const DB_VERSION = 1;
const ALMACEN = 'estadoActual';

export interface EstadoGuardado {
  sedes: Registro[];
  contador: number;
  sedesAbiertas: string[];
}

function abrirDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const peticion = indexedDB.open(DB_NOMBRE, DB_VERSION);
    peticion.onupgradeneeded = (evento) => {
      const db = (evento.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(ALMACEN)) {
        db.createObjectStore(ALMACEN, { keyPath: 'id' });
      }
    };
    peticion.onsuccess = (evento) => resolve((evento.target as IDBOpenDBRequest).result);
    peticion.onerror = (evento) => reject((evento.target as IDBOpenDBRequest).error);
  });
}

export async function guardarEstado(datos: EstadoGuardado): Promise<void> {
  const db = await abrirDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(ALMACEN, 'readwrite');
    tx.objectStore(ALMACEN).put({ id: 'actual', ...datos });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function cargarEstado(): Promise<EstadoGuardado | null> {
  try {
    const db = await abrirDB();
    const resultado = await new Promise<EstadoGuardado | undefined>((resolve, reject) => {
      const tx = db.transaction(ALMACEN, 'readonly');
      const peticion = tx.objectStore(ALMACEN).get('actual');
      peticion.onsuccess = () => resolve(peticion.result as EstadoGuardado | undefined);
      peticion.onerror = () => reject(peticion.error);
    });
    return resultado || null;
  } catch {
    return null;
  }
}

export async function borrarEstado(): Promise<void> {
  try {
    const db = await abrirDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(ALMACEN, 'readwrite');
      tx.objectStore(ALMACEN).delete('actual');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignorar errores de limpieza
  }
}
