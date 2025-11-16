export interface GuestGroup {
  id: string;
  name: string;
  limit: number;
  scans: number;
}

export type View = 'generator' | 'scanner';
