/**
 * Progress photos are kept in the browser's own database on the device and
 * are never uploaded. They do not sync to other devices, and clearing the
 * browser's data removes them.
 */
/** Up to three photos a day: front, side and back. */
export const POSES = ["front", "side", "back"] as const;
export type Pose = (typeof POSES)[number];

export interface ProgressPhoto {
  /** `${uid}|${date}` for a front photo (as photos were kept before poses), `${uid}|${date}|${pose}` otherwise. */
  key: string;
  uid: string;
  date: string;
  /** Missing on photos saved before poses, which were all front photos. */
  pose?: Pose;
  blob: Blob;
  /** Weight on the day in kg, shown under the photo. */
  weightKg?: number;
}

const DB = "wlj-photos";
const STORE = "photos";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore(STORE, { keyPath: "key" });
      store.createIndex("uid", "uid");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = work(tx.objectStore(STORE));
        tx.oncomplete = () => {
          db.close();
          resolve(req.result);
        };
        tx.onerror = tx.onabort = () => {
          db.close();
          reject(tx.error ?? req.error);
        };
      }),
  );
}

const photoKey = (uid: string, date: string, pose: Pose) => (pose === "front" ? `${uid}|${date}` : `${uid}|${date}|${pose}`);

/** The pose of a photo, counting older photos without one as front. */
export const poseOf = (p: ProgressPhoto): Pose => p.pose ?? "front";

/** A person's photos, oldest first, and front, side, back within a day. */
export async function listPhotos(uid: string): Promise<ProgressPhoto[]> {
  const all = await run<ProgressPhoto[]>("readonly", (s) => s.index("uid").getAll(uid));
  return all.sort((a, b) => a.date.localeCompare(b.date) || POSES.indexOf(poseOf(a)) - POSES.indexOf(poseOf(b)));
}

export async function savePhoto(uid: string, date: string, blob: Blob, weightKg?: number, pose: Pose = "front") {
  await run("readwrite", (s) => s.put({ key: photoKey(uid, date, pose), uid, date, pose, blob, weightKg } satisfies ProgressPhoto));
}

/**
 * Moves a photo to another view (say a side photo that was saved as front).
 * Returns false, changing nothing, when that day already has a photo in that view.
 */
export async function changePose(photo: ProgressPhoto, pose: Pose): Promise<boolean> {
  const key = photoKey(photo.uid, photo.date, pose);
  if (key === photo.key) return true;
  const existing = await run<ProgressPhoto | undefined>("readonly", (s) => s.get(key));
  if (existing) return false;
  await run("readwrite", (s) => {
    s.delete(photo.key);
    return s.put({ ...photo, key, pose } satisfies ProgressPhoto);
  });
  return true;
}

export async function deletePhoto(key: string) {
  await run("readwrite", (s) => s.delete(key));
}

/** Removes every photo for a person on this device, used when an account is deleted. */
export async function deleteAllPhotos(uid: string) {
  const all = await listPhotos(uid).catch(() => []);
  await Promise.all(all.map((p) => deletePhoto(p.key)));
}

/** Shrinks a camera photo so a year of them stays small. */
export async function shrinkPhoto(file: File, maxSide = 1280): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read that photo."))), "image/jpeg", 0.85));
}
