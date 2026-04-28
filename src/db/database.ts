import Dexie, { type EntityTable } from 'dexie';

export interface Distraction {
  id: number;
  who: string;
  why: string;
  when: Date;
  duration: number; // in minutes
  color: string;
}

const db = new Dexie('DistractionsDB') as Dexie & {
  distractions: EntityTable<
    Distraction,
    'id' // primary key "id" (for the typings only)
  >;
};

// Schema declaration
db.version(1).stores({
  distractions: '++id, who, why, when, duration, color' // primary key and indexed props
});

export { db };
