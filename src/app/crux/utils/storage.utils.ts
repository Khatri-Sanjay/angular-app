type StorageType = 'local' | 'session';

export enum SessionType {
  Layout = 'layout',
}

export class StorageUtil {
  private static getStorage(type: StorageType): Storage {
    return type === 'local' ? localStorage : sessionStorage;
  }

  static setItem<T>(key: SessionType, value: T, type: StorageType = 'local'): void {
    try {
      const storage = this.getStorage(type);
      const serializedValue = JSON.stringify(value);
      storage.setItem(key, serializedValue);
    } catch (error) {
      console.error(`Error saving ${key} to ${type}Storage`, error);
    }
  }

  static getItem<T>(key: SessionType, type: StorageType = 'local'): T | null {
    try {
      const storage = this.getStorage(type);
      const serializedValue = storage.getItem(key);
      if (serializedValue === null) return null;
      return JSON.parse(serializedValue) as T;
    } catch (error) {
      console.error(`Error reading ${key} from ${type}Storage`, error);
      return null;
    }
  }

  static removeItem(key: SessionType, type: StorageType = 'local'): void {
    try {
      const storage = this.getStorage(type);
      storage.removeItem(key);
    } catch (error) {
      console.error(`Error removing ${key} from ${type}Storage`, error);
    }
  }

  static clear(type: StorageType = 'local'): void {
    try {
      const storage = this.getStorage(type);
      storage.clear();
    } catch (error) {
      console.error(`Error clearing ${type}Storage`, error);
    }
  }
}

