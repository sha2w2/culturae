// LocalStorage utilities for Culturae

export const STORAGE_KEYS = {
  INITIATED: 'culturae_initiated',
  SCHOLAR_NAME: 'culturae_scholar',
  PRIMARY_PATH: 'culturae_primary_path',
  AMBIENT: 'culturae_ambient',
  JOURNAL: 'culturae_journal',
  ATLAS_STATE: 'culturae_atlas_state',
  PROFILE: 'culturae_profile',
} as const;

export const getStorageItem = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
};

export const setStorageItem = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
};

export const removeStorageItem = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Failed to remove from localStorage:', error);
  }
};

// Roman numeral converter
export const toRomanNumerals = (num: number): string => {
  const lookup: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
  ];
  
  let result = '';
  for (const [value, symbol] of lookup) {
    while (num >= value) {
      result += symbol;
      num -= value;
    }
  }
  return result;
};

export const formatDateRoman = (date: Date): string => {
  const day = toRomanNumerals(date.getDate());
  const month = toRomanNumerals(date.getMonth() + 1);
  const year = toRomanNumerals(date.getFullYear());
  return `${day}.${month}.${year}`;
};
