import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export type ImageSource = 'camera' | 'library';

export class ImagePickError extends Error {
  code: 'permission' | 'too_large' | 'failed';

  constructor(message: string, code: 'permission' | 'too_large' | 'failed' = 'failed') {
    super(message);
    this.name = 'ImagePickError';
    this.code = code;
  }
}

async function uriToDataUrl(uri: string, mimeType?: string): Promise<string> {
  if (uri.startsWith('data:')) return uri;
  const response = await fetch(uri);
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new ImagePickError('Could not read that image.'));
    };
    reader.onerror = () => reject(new ImagePickError('Could not read that image.'));
    reader.readAsDataURL(blob);
  });
}

export async function pickMultipleClothingImages(): Promise<string[]> {
  try {
    if (Platform.OS !== 'web') {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        throw new ImagePickError(
          'Photo access is off. Allow photo access in your device settings, then try again.',
          'permission',
        );
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.5,
      base64: true,
      exif: false,
      selectionLimit: 12,
    });
    if (result.canceled || !result.assets?.length) return [];
    const out: string[] = [];
    for (const asset of result.assets) {
      let dataUrl: string;
      if (asset.base64) {
        let mime = asset.mimeType || 'image/jpeg';
        if (!/^image\/(png|jpe?g|webp)$/i.test(mime)) mime = 'image/jpeg';
        dataUrl = `data:${mime};base64,${asset.base64}`;
      } else {
        dataUrl = await uriToDataUrl(asset.uri, asset.mimeType);
      }
      if (dataUrl.length <= 9_500_000) out.push(dataUrl);
    }
    return out;
  } catch (error) {
    if (error instanceof ImagePickError) throw error;
    const message = error instanceof Error ? error.message : 'Unknown error';
    throw new ImagePickError(`Could not open those photos. ${message}`, 'failed');
  }
}

export async function pickClothingImage(source: ImageSource): Promise<string | null> {
  try {
    if (Platform.OS !== 'web') {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          throw new ImagePickError(
            'Camera access is off. Allow camera access in your device settings, or choose a photo from your gallery instead.',
            'permission',
          );
        }
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          throw new ImagePickError(
            'Photo access is off. Allow photo access in your device settings, or take a new photo instead.',
            'permission',
          );
        }
      }
    }

    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.55,
      base64: true,
      exif: false,
    };

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);

    if (result.canceled || !result.assets?.length) return null;
    const asset = result.assets[0];

    let dataUrl: string;
    if (asset.base64) {
      let mime = asset.mimeType || 'image/jpeg';
      if (!/^image\/(png|jpe?g|webp)$/i.test(mime)) mime = 'image/jpeg';
      dataUrl = `data:${mime};base64,${asset.base64}`;
    } else {
      dataUrl = await uriToDataUrl(asset.uri, asset.mimeType);
    }

    if (dataUrl.length > 9_500_000) {
      throw new ImagePickError('That photo is too large to store. Choose a smaller image and try again.', 'too_large');
    }
    return dataUrl;
  } catch (error) {
    if (error instanceof ImagePickError) throw error;
    const message = error instanceof Error ? error.message : 'Unknown error';
    throw new ImagePickError(`Could not open that photo. ${message}`, 'failed');
  }
}
