export interface VideoInfo {
  id: number;
  title: string;
  description: string;
  tags: string[];
  thumbnailUrl: string;
  thumbnailTimestamp?: number;
  videoWidth?: number;
  videoHeight?: number;
  status: string;
  hasFile: boolean;
  fileName: string;
  createdAt: string;
  updatedAt: string;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('RocketTube');
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
}

function getAllFromStore(db: IDBDatabase, storeName: string): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
}

export async function getVideosFromDB(): Promise<VideoInfo[]> {
  try {
    const db = await openDB();
    const videos = await getAllFromStore(db, 'videos');
    db.close();
    return videos.map((v: any) => ({
      id: v.id!,
      title: v.title || '',
      description: v.description || '',
      tags: v.tags || [],
      thumbnailUrl: v.thumbnailUrl || '',
      thumbnailTimestamp: v.thumbnailTimestamp,
      videoWidth: v.videoWidth,
      videoHeight: v.videoHeight,
      status: v.status || 'draft',
      hasFile: !!v.file,
      fileName: v.file?.name || v.fileName || '',
      createdAt: typeof v.createdAt === 'string' ? v.createdAt : v.createdAt?.toISOString?.() || '',
      updatedAt: typeof v.updatedAt === 'string' ? v.updatedAt : v.updatedAt?.toISOString?.() || '',
    }));
  } catch (err) {
    console.error('[RocketTube] Erro ao ler IndexedDB:', err);
    return [];
  }
}
