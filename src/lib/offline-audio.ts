const DATABASE_NAME = "docleo-playlist-offline-audio";
const STORE_NAME = "tracks";

type OfflineTrack = { id: string; audio: Blob };

let databasePromise: Promise<IDBDatabase> | null = null;

function openDatabase() {
  if (databasePromise) return databasePromise;
  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME, { keyPath: "id" });
    };
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => {
        database.close();
        databasePromise = null;
      };
      resolve(database);
    };
    request.onerror = () => reject(request.error ?? new Error("Não foi possível abrir o armazenamento offline"));
  }).catch((error: unknown) => {
    databasePromise = null;
    throw error;
  });
  return databasePromise;
}

export async function getOfflineAudio(id: string): Promise<Blob | null> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(id);
    request.onsuccess = () => resolve((request.result as OfflineTrack | undefined)?.audio ?? null);
    request.onerror = () => reject(request.error ?? new Error("Não foi possível ler o áudio offline"));
  });
}

export async function saveOfflineAudio(id: string, url: string): Promise<void> {
  if (await getOfflineAudio(id)) return;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Falha ao preparar o áudio para ouvir offline (${response.status})`);
  const audio = await response.blob();
  if (!audio.size) throw new Error("O arquivo de áudio recebido está vazio");

  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put({ id, audio } satisfies OfflineTrack);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Não foi possível salvar o áudio offline"));
    transaction.onabort = () => reject(transaction.error ?? new Error("O armazenamento offline foi interrompido"));
  });
}
