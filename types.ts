export type ScreenState = 'SETUP' | 'ARENA';

export interface Contestant {
  id: string;
  name: string;
}

export interface Winner extends Contestant {
  wonAt: Date;
}

declare global {
  interface Window {
    XLSX: any;
  }
}