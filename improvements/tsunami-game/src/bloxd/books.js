import { GEAR, PROFILE_KEY } from "../config.js";
import { emptyBook, readBook, record } from "../core/logbook.js";

// Reject records whose data would be silently dropped or normalized by readBook.
// This conservative policy can reject legacy/custom records; preserve them for review.
function validateStoredBook(value) {
  if (value == null || value === "") return;
  if (typeof value !== "string") throw new Error("Record is not text");
  const data = JSON.parse(value);
  if (!data || typeof data !== "object" || Array.isArray(data) || ![1, 2].includes(data.v)) throw new Error("Invalid record");
  const allowed = data.v === 1 ? ["v", "finishes", "clean", "best"] : ["v", "finishes", "clean", "best", "money", "gear"];
  if (Object.keys(data).some(key => !allowed.includes(key))) throw new Error("Unknown record field");
  for (const field of ["finishes", "clean", "best", ...(data.v === 2 ? ["money"] : [])]) {
    if (Object.prototype.hasOwnProperty.call(data, field) && (!Number.isSafeInteger(data[field]) || data[field] < 0)) throw new Error("Invalid record number");
  }
  const finishes = data.finishes ?? 0;
  if ((data.clean ?? 0) > finishes || (!finishes && (data.best ?? 0) !== 0)) throw new Error("Inconsistent record");
  if (Object.prototype.hasOwnProperty.call(data, "gear")) {
    if (!Array.isArray(data.gear) || new Set(data.gear).size !== data.gear.length || data.gear.some(key => !GEAR.some(g => g.key === key))) throw new Error("Invalid record gear");
  }
}

export function loadBook(api, guard, id) {
  try {
    const raw = api.getPlayerDbValue(id, PROFILE_KEY);
    validateStoredBook(raw);
    return { data: readBook(raw), writable: true, dirty: false };
  } catch (error) {
    // Une lecture en panne n'autorise pas à écraser un record valide par zéro.
    guard.report("lecture du carnet", error);
    return { data: emptyBook(), writable: false, dirty: false };
  }
}
export function win(api, guard, p, ticks, clean) {
  updateBook(api, guard, p, record(p.book.data, ticks, clean));
}
export function updateBook(api, guard, p, data) {
  p.book.data = data;
  p.book.dirty = true;
  saveBook(api, guard, p);
}
export function saveBook(api, guard, p) {
  if (!p.book.dirty || !p.book.writable) return;
  try {
    api.setPlayerDbValue(p.id, PROFILE_KEY, JSON.stringify({ v: 2, ...p.book.data }));
    p.book.dirty = false;
  } catch (error) {
    guard.report("sauvegarde du carnet", error);
  }
}
