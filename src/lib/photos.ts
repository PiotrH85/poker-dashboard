import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { uid } from './id';
import { confirmAlert } from './confirm';

const DIR_NAME = 'player-photos';

function isUri(photo: string) {
  return /^(file|data|blob|https?|content|ph|assets-library):/.test(photo);
}

/**
 * Zwraca URI do wyświetlenia. Na iOS zapisujemy tylko nazwę pliku, bo ścieżka do katalogu
 * aplikacji zmienia się po aktualizacji – pełną ścieżkę składamy przy odczycie.
 */
export function photoUri(photo?: string): string | undefined {
  if (!photo) return undefined;
  if (isUri(photo)) return photo;
  return new File(Paths.document, DIR_NAME, photo).uri;
}

async function persist(uri: string): Promise<string> {
  if (Platform.OS === 'web') return uri;
  const dir = new Directory(Paths.document, DIR_NAME);
  if (!dir.exists) dir.create({ intermediates: true });
  const name = `${uid()}.jpg`;
  new File(uri).copy(new File(dir, name));
  return name;
}

export function deletePhoto(photo?: string) {
  if (!photo || isUri(photo) || Platform.OS === 'web') return;
  try {
    const f = new File(Paths.document, DIR_NAME, photo);
    if (f.exists) f.delete();
  } catch {
    // ignorujemy – plik mógł już nie istnieć
  }
}

const PICK_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.6,
  base64: Platform.OS === 'web',
};

async function finish(res: ImagePicker.ImagePickerResult): Promise<string | null> {
  if (res.canceled || !res.assets?.[0]) return null;
  const a = res.assets[0];
  const uri = Platform.OS === 'web' && a.base64 ? `data:image/jpeg;base64,${a.base64}` : a.uri;
  return persist(uri);
}

export async function takePhoto(): Promise<string | null> {
  if (Platform.OS !== 'web') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      confirmAlert('Brak dostępu do aparatu', 'Włącz dostęp do aparatu w Ustawieniach iPhone’a.');
      return null;
    }
  }
  return finish(await ImagePicker.launchCameraAsync(PICK_OPTIONS));
}

export async function pickPhoto(): Promise<string | null> {
  return finish(await ImagePicker.launchImageLibraryAsync(PICK_OPTIONS));
}
