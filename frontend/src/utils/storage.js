const storage = window.sessionStorage; // Switch to sessionStorage if you want persistence across tabs

export const getItem = (key) => {
  const item = storage.getItem(key);
  try {
    return JSON.parse(item);
  } catch (e) {
    return item;
  }
};

export const setItem = (key, value) => {
  const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
  storage.setItem(key, stringValue);
};

export const removeItem = (key) => {
  storage.removeItem(key);
};

export const clear = () => {
  storage.clear();
};

export default { getItem, setItem, removeItem, clear };
