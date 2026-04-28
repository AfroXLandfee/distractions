import Dexie, { type EntityTable } from 'dexie';

export interface Distraction {
  id?: number;
  who: string;
  why: string;
  when: Date;
  duration: number; // in minutes
  color: string;
}

export interface Settings {
  id: string; // 'global'
  workingDays: number[]; // 0-6 (0=Sunday, 1=Monday, etc.)
  workingHoursStart: number; // e.g., 9
  workingHoursEnd: number; // e.g., 17
}

const db = new Dexie('DistractionsDB') as Dexie & {
  distractions: EntityTable<Distraction, 'id'>;
  settings: EntityTable<Settings, 'id'>;
};

// Schema declaration
db.version(1).stores({
  distractions: '++id, who, why, when, duration, color' // primary key and indexed props
});

db.version(2).stores({
  distractions: '++id, who, why, when, duration, color',
  settings: 'id'
}).upgrade(async (tx) => {
  await tx.table('settings').put({
    id: 'global',
    workingDays: [1, 2, 3, 4, 5], // Monday to Friday
    workingHoursStart: 9,
    workingHoursEnd: 17
  });
});

export { db };
