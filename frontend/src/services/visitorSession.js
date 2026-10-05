const STORAGE_KEY = "smartspace:visitor-session:v1";

export const getVisitorSessionId = () => {
  if (typeof window === "undefined") return "";
  try {
    let id = window.sessionStorage.getItem(STORAGE_KEY);
    if (!id) {
      id = window.crypto?.randomUUID?.();
      if (!id) {
        id = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (character) => {
          const random = Math.floor(Math.random() * 16);
          return (character === "x" ? random : (random & 0x3) | 0x8).toString(16);
        });
      }
      window.sessionStorage.setItem(STORAGE_KEY, id);
    }
    return id;
  } catch {
    return "";
  }
};