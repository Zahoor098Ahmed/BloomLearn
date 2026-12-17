import { Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";

/**
 * Keep a child's photo for good. The camera puts its picture in the cache
 * folder, which the phone may empty at any time; this copies it into the app's
 * own documents folder (kept until the app is removed). On the web the photo is
 * already a data URL saved with the profile, so it is returned as is.
 */
export async function persistPhoto(uri: string | undefined, childId: string): Promise<string | undefined> {
  if (!uri || Platform.OS === "web" || uri.startsWith("data:")) return uri;
  const docs = FileSystem.documentDirectory;
  if (!docs || uri.startsWith(docs)) return uri;
  try {
    const dir = `${docs}faces/`;
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true }).catch(() => {});
    // a new name each time so an image cache never shows the old photo
    const target = `${dir}${childId}-${Date.now()}.jpg`;
    await FileSystem.copyAsync({ from: uri, to: target });
    return target;
  } catch {
    return uri; // keep the cache copy rather than lose the photo
  }
}

/** Remove a saved photo (when a child's profile is deleted or the photo replaced). */
export async function removePhoto(uri: string | undefined): Promise<void> {
  const docs = FileSystem.documentDirectory;
  if (!uri || Platform.OS === "web" || !docs || !uri.startsWith(`${docs}faces/`)) return;
  await FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {});
}
