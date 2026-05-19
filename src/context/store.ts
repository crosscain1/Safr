import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Plan = 'solo' | 'family';

export interface Child {
  id: string;
  name: string;
  age: number;
  initials: string;
  color: string;
  active: boolean;
  speed: number;
  status: 'driving' | 'parked';
}

export interface AppEntry {
  id: string;
  name: string;
  color: string;
  locked: boolean;
  category: string;
}

export interface Account {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  plan: Plan;
  joined: string;
}

interface SafrStore {
  // Auth
  account: Account | null;
  setAccount: (a: Account | null) => void;

  // Drive
  driveActive: boolean;
  speed: number;
  usingRealGPS: boolean;
  driveScore: number;
  streak: number;
  setDriveActive: (v: boolean) => void;
  setSpeed: (s: number) => void;
  setUsingRealGPS: (v: boolean) => void;

  // Plan & mode
  plan: Plan;
  familyMode: boolean;
  setPlan: (p: Plan) => void;
  setFamilyMode: (v: boolean) => void;

  // Family linking
  familyCode: string | null;          // parent's code (shown to parent, shared with child)
  childFamilyCode: string | null;     // code this device joined as child
  childId: string | null;             // this device's child ID in the family doc
  parentControlled: boolean;          // true = parent is controlling this device
  canSelfControl: boolean;            // true = parent allowed child to override
  setFamilyCode: (c: string | null) => void;
  setChildFamilyCode: (c: string | null) => void;
  setChildId: (id: string | null) => void;
  setParentControlled: (v: boolean) => void;
  setCanSelfControl: (v: boolean) => void;

  // Children
  children: Child[];
  setChildren: (ch: Child[]) => void;
  toggleChild: (id: string) => void;
  updateChildSpeed: (id: string, speed: number) => void;

  // Apps
  apps: AppEntry[];
  toggleApp: (id: string) => void;
}

const DEFAULT_CHILDREN: Child[] = [
  { id: 'emma',  name: 'Emma',  age: 14, initials: 'EM', color: '#6366f1', active: true,  speed: 0, status: 'parked' },
  { id: 'tyler', name: 'Tyler', age: 16, initials: 'TY', color: '#0ea5e9', active: true,  speed: 0, status: 'parked' },
  { id: 'sofia', name: 'Sofia', age: 11, initials: 'SO', color: '#f43f5e', active: false, speed: 0, status: 'parked' },
];

const DEFAULT_APPS: AppEntry[] = [
  { id: 'tiktok',    name: 'TikTok',     color: '#000000', locked: true,  category: 'Social' },
  { id: 'instagram', name: 'Instagram',  color: '#e1306c', locked: true,  category: 'Social' },
  { id: 'snapchat',  name: 'Snapchat',   color: '#fffc00', locked: true,  category: 'Social' },
  { id: 'x',         name: 'X',          color: '#111827', locked: false, category: 'Social' },
  { id: 'facebook',  name: 'Facebook',   color: '#1877f2', locked: false, category: 'Social' },
  { id: 'youtube',   name: 'YouTube',    color: '#ff0000', locked: true,  category: 'Entertainment' },
  { id: 'netflix',   name: 'Netflix',    color: '#e50914', locked: true,  category: 'Entertainment' },
  { id: 'spotify',   name: 'Spotify',    color: '#1db954', locked: false, category: 'Music' },
  { id: 'roblox',    name: 'Roblox',     color: '#e00000', locked: true,  category: 'Gaming' },
  { id: 'discord',   name: 'Discord',    color: '#5865f2', locked: false, category: 'Messaging' },
  { id: 'whatsapp',  name: 'WhatsApp',   color: '#25d366', locked: false, category: 'Messaging' },
  { id: 'reddit',    name: 'Reddit',     color: '#ff4500', locked: false, category: 'News' },
  { id: 'chrome',    name: 'Chrome',     color: '#4285f4', locked: false, category: 'Productivity' },
];

export const useStore = create<SafrStore>((set) => ({
  account: null,
  setAccount: (a) => set({ account: a }),

  driveActive: true,
  speed: 0,
  usingRealGPS: false,
  driveScore: 94,
  streak: 23,
  setDriveActive: (v) => set({ driveActive: v }),
  setSpeed: (s) => set({ speed: s }),
  setUsingRealGPS: (v) => set({ usingRealGPS: v }),

  plan: 'solo',
  familyMode: false,
  setPlan: (p) => set({ plan: p, familyMode: p === 'family' }),
  setFamilyMode: (v) => set({ familyMode: v }),

  familyCode: null,
  childFamilyCode: null,
  childId: null,
  parentControlled: false,
  canSelfControl: false,
  setFamilyCode: (c) => set({ familyCode: c }),
  setChildFamilyCode: (c) => set({ childFamilyCode: c }),
  setChildId: (id) => set({ childId: id }),
  setParentControlled: (v) => set({ parentControlled: v }),
  setCanSelfControl: (v) => set({ canSelfControl: v }),

  children: DEFAULT_CHILDREN,
  setChildren: (ch) => set({ children: ch }),
  toggleChild: (id) =>
    set((state) => ({
      children: state.children.map((c) =>
        c.id === id ? { ...c, active: !c.active } : c
      ),
    })),
  updateChildSpeed: (id, speed) =>
    set((state) => ({
      children: state.children.map((c) =>
        c.id === id
          ? { ...c, speed, status: speed > 5 ? 'driving' : 'parked' }
          : c
      ),
    })),

  apps: DEFAULT_APPS,
  toggleApp: (id) =>
    set((state) => ({
      apps: state.apps.map((a) =>
        a.id === id ? { ...a, locked: !a.locked } : a
      ),
    })),
}));
