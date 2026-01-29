const store: Record<string, string> = {};

export default {
  getItem: async (key: string): Promise<string | null> => {
    return store[key] ?? null;
  },
  setItem: async (key: string, value: string): Promise<void> => {
    store[key] = value;
  },
  removeItem: async (key: string): Promise<void> => {
    delete store[key];
  },
};
