import {
  doc, setDoc, updateDoc, getDoc, onSnapshot,
  serverTimestamp, DocumentSnapshot,
} from 'firebase/firestore';
import { getDB } from './firebase';

export type ChildRecord = {
  name: string;
  email: string;
  active: boolean;
  canSelfControl: boolean;
  speed: number;
  joinedAt?: unknown;
  lastSeen?: unknown;
};

export type FamilyDoc = {
  parentName: string;
  children: Record<string, ChildRecord>;
};

/** Deterministic 6-char family code from email */
export function generateFamilyCode(email: string): string {
  let h = 5381;
  for (let i = 0; i < email.length; i++) h = (((h << 5) + h) + email.charCodeAt(i)) | 0;
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  let abs = Math.abs(h);
  for (let i = 0; i < 6; i++) { code += chars[abs % chars.length]; abs = Math.floor(abs / chars.length); }
  return code;
}

/** Create/ensure family document for a parent */
export async function ensureFamilyDoc(code: string, parentName: string) {
  const db = getDB();
  if (!db) return;
  const ref = doc(db, 'families', code);
  await setDoc(ref, { parentName, updatedAt: serverTimestamp() }, { merge: true });
}

/** Parent listens for real-time updates from all children */
export function listenToFamilyAsParent(
  code: string,
  onUpdate: (children: Record<string, ChildRecord>) => void
) {
  const db = getDB();
  if (!db) return () => {};
  const ref = doc(db, 'families', code);
  return onSnapshot(ref, (snap: DocumentSnapshot) => {
    if (!snap.exists()) return;
    const data = snap.data() as FamilyDoc;
    onUpdate(data.children || {});
  });
}

/** Parent toggles a child's Safr on/off — child phone responds instantly */
export async function setChildActive(code: string, childId: string, active: boolean) {
  const db = getDB();
  if (!db) return;
  await updateDoc(doc(db, 'families', code), {
    [`children.${childId}.active`]: active,
  });
}

/** Parent grants or revokes child self-control */
export async function setChildSelfControl(code: string, childId: string, canControl: boolean) {
  const db = getDB();
  if (!db) return;
  await updateDoc(doc(db, 'families', code), {
    [`children.${childId}.canSelfControl`]: canControl,
  });
}

/** Child joins a family using parent's code */
export async function joinFamily(
  code: string,
  childInfo: { id: string; name: string; email: string }
): Promise<{ success: boolean; parentName?: string }> {
  const db = getDB();
  if (!db) return { success: false };
  const ref = doc(db, 'families', code);
  const snap = await getDoc(ref);
  if (!snap.exists()) return { success: false };
  const parentName = (snap.data() as FamilyDoc).parentName;
  await updateDoc(ref, {
    [`children.${childInfo.id}`]: {
      name: childInfo.name,
      email: childInfo.email,
      active: true,
      canSelfControl: false,
      speed: 0,
      joinedAt: serverTimestamp(),
    },
  });
  return { success: true, parentName };
}

/** Child listens to their own active/canSelfControl status */
export function listenAsChild(
  code: string,
  childId: string,
  onUpdate: (data: ChildRecord) => void
) {
  const db = getDB();
  if (!db) return () => {};
  const ref = doc(db, 'families', code);
  return onSnapshot(ref, (snap: DocumentSnapshot) => {
    if (!snap.exists()) return;
    const child = (snap.data() as FamilyDoc).children?.[childId];
    if (child) onUpdate(child);
  });
}

let speedWriteTimer: ReturnType<typeof setTimeout> | null = null;

/** Child writes their live speed to Firestore (throttled to every 3s) */
export function writeChildSpeed(code: string, childId: string, speedMph: number) {
  if (speedWriteTimer) return;
  speedWriteTimer = setTimeout(() => { speedWriteTimer = null; }, 3000);
  const db = getDB();
  if (!db) return;
  updateDoc(doc(db, 'families', code), {
    [`children.${childId}.speed`]: Math.round(speedMph),
    [`children.${childId}.lastSeen`]: serverTimestamp(),
  }).catch(() => {});
}
