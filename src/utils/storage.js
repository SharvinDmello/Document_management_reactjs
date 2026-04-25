const DB = "dp3";

export const loadDocs = () => {
  try {
    return JSON.parse(localStorage.getItem(DB) || "[]");
  } catch {
    return [];
  }
};

export const saveDocs = (d) => {
  localStorage.setItem(DB, JSON.stringify(d));
};