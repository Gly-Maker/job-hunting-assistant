import { AppStorage, DEFAULT_STORAGE } from '../types';

export async function getStorage<K extends keyof AppStorage>(key: K): Promise<AppStorage[K]> {
  const result = await chrome.storage.local.get(key);
  if (result[key] !== undefined) return result[key];
  return DEFAULT_STORAGE[key];
}

export async function setStorage<K extends keyof AppStorage>(key: K, value: AppStorage[K]): Promise<void> {
  await chrome.storage.local.set({ [key]: value });
}

export async function getAllStorage(): Promise<AppStorage> {
  const result = await chrome.storage.local.get(null);
  return { ...DEFAULT_STORAGE, ...result } as AppStorage;
}

export async function addToArray<K extends keyof AppStorage>(
  key: K,
  item: AppStorage[K] extends (infer T)[] ? T : never
): Promise<void> {
  const arr = (await getStorage(key)) as unknown[];
  arr.push(item);
  await setStorage(key, arr as AppStorage[K]);
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function now(): string {
  return new Date().toISOString();
}
