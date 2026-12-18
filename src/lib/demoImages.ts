import type { ImageSourcePropType } from 'react-native';

export const DEMO_IMAGE_SOURCES: Record<string, ImageSourcePropType> = {
  'demo:white-shirt': require('../../assets/demo/white-shirt.png'),
  'demo:black-tee': require('../../assets/demo/black-tee.png'),
  'demo:blue-jeans': require('../../assets/demo/blue-jeans.png'),
  'demo:cream-sweater': require('../../assets/demo/cream-sweater.png'),
  'demo:black-blazer': require('../../assets/demo/black-blazer.png'),
  'demo:beige-trench': require('../../assets/demo/beige-trench.png'),
  'demo:white-sneakers': require('../../assets/demo/white-sneakers.png'),
  'demo:tan-tote': require('../../assets/demo/tan-tote.png'),
  'demo:olive-cargo': require('../../assets/demo/olive-cargo.png'),
  'demo:striped-shirt': require('../../assets/demo/striped-shirt.png'),
};

export function isDemoImage(uri: string): boolean {
  return uri.startsWith('demo:');
}

export function getDemoImage(uri: string): ImageSourcePropType | null {
  return DEMO_IMAGE_SOURCES[uri] ?? null;
}
