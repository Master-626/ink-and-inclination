import type { CustomNovelRecord } from "../stories/custom";

export const CUSTOM_NOVELS_DB_NAME = "ink-inclination-db";
export const CUSTOM_NOVELS_STORE = "custom-novels";
export const CUSTOM_NOVELS_FALLBACK_KEY = "ink-inclination:custom-novels";

export type StorageWriteResult = { ok: true } | { ok: false; error: "quota" | "unavailable" };

function hasIndexedDb(): boolean {
  return typeof indexedDB !== "undefined" && indexedDB !== null;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      const request = indexedDB.open(CUSTOM_NOVELS_DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(CUSTOM_NOVELS_STORE)) {
          db.createObjectStore(CUSTOM_NOVELS_STORE, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error("idb_open_failed"));
    } catch (error) {
      reject(error);
    }
  });
}

function isQuotaError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const name = (error as { name?: string }).name ?? "";
  return name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED";
}

function readFallbackList(): CustomNovelRecord[] {
  try {
    const raw = localStorage.getItem(CUSTOM_NOVELS_FALLBACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is CustomNovelRecord =>
      Boolean(item && typeof item === "object" && typeof (item as CustomNovelRecord).id === "string"));
  } catch {
    return [];
  }
}

function writeFallbackList(records: CustomNovelRecord[]): StorageWriteResult {
  try {
    localStorage.setItem(CUSTOM_NOVELS_FALLBACK_KEY, JSON.stringify(records));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: isQuotaError(error) ? "quota" : "unavailable" };
  }
}

export async function listCustomNovels(): Promise<CustomNovelRecord[]> {
  if (hasIndexedDb()) {
    try {
      const db = await openDatabase();
      const records = await new Promise<CustomNovelRecord[]>((resolve, reject) => {
        const tx = db.transaction(CUSTOM_NOVELS_STORE, "readonly");
        const req = tx.objectStore(CUSTOM_NOVELS_STORE).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => reject(req.error);
      });
      db.close();
      const fallback = readFallbackList();
      if (fallback.length > 0) {
        const seen = new Set(records.map((r) => r.id));
        for (const item of fallback) {
          if (!seen.has(item.id)) records.push(item);
        }
      }
      return records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } catch {
      return readFallbackList().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
  }
  return readFallbackList().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getCustomNovel(id: string): Promise<CustomNovelRecord | null> {
  const all = await listCustomNovels();
  return all.find((item) => item.id === id) ?? null;
}

export async function saveCustomNovel(record: CustomNovelRecord): Promise<StorageWriteResult> {
  if (hasIndexedDb()) {
    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(CUSTOM_NOVELS_STORE, "readwrite");
        tx.objectStore(CUSTOM_NOVELS_STORE).put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
      db.close();
      return { ok: true };
    } catch (error) {
      if (isQuotaError(error)) return { ok: false, error: "quota" };
      // Fall back to localStorage if IDB failed to open/commit
    }
  }
  const existing = readFallbackList().filter((item) => item.id !== record.id);
  return writeFallbackList([record, ...existing]);
}

export async function renameCustomNovel(id: string, title: string): Promise<StorageWriteResult> {
  const trimmed = title.trim();
  if (!trimmed) return { ok: false, error: "unavailable" };
  const record = await getCustomNovel(id);
  if (!record) return { ok: false, error: "unavailable" };
  return saveCustomNovel({
    ...record,
    title: trimmed,
    digest: { ...record.digest, titleGuess: trimmed },
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteCustomNovel(id: string): Promise<void> {
  if (hasIndexedDb()) {
    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(CUSTOM_NOVELS_STORE, "readwrite");
        tx.objectStore(CUSTOM_NOVELS_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch {
      /* ignore and still clear fallback */
    }
  }
  const remaining = readFallbackList().filter((item) => item.id !== id);
  if (remaining.length > 0) writeFallbackList(remaining);
  else {
    try {
      localStorage.removeItem(CUSTOM_NOVELS_FALLBACK_KEY);
    } catch {
      /* ignore */
    }
  }
}

export async function clearCustomNovels(): Promise<void> {
  try {
    localStorage.removeItem(CUSTOM_NOVELS_FALLBACK_KEY);
  } catch {
    /* ignore */
  }
  if (!hasIndexedDb()) return;
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CUSTOM_NOVELS_STORE, "readwrite");
      tx.objectStore(CUSTOM_NOVELS_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    /* ignore */
  }
}
