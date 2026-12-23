import AsyncStorage from '@react-native-async-storage/async-storage';

export type HumorItem = {
  id: string;
  rate: number;
  datetime: number;
  description: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isHumorItem(value: unknown): value is HumorItem {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.rate === 'number' &&
    Number.isInteger(value.rate) &&
    value.rate >= 1 &&
    value.rate <= 5 &&
    typeof value.datetime === 'number' &&
    Number.isFinite(value.datetime) &&
    typeof value.description === 'string'
  );
}

export async function getHumorItems(): Promise<HumorItem[]> {
  const storedItems = await AsyncStorage.getItem('humor-items');
  if (storedItems === null) return [];

  const items: unknown = JSON.parse(storedItems);
  if (!Array.isArray(items) || !items.every(isHumorItem)) {
    throw new Error('Saved humor records have an invalid format.');
  }

  return items;
}

export async function saveHumorItems(items: HumorItem[]): Promise<void> {
  await AsyncStorage.setItem('humor-items', JSON.stringify(items));
}
