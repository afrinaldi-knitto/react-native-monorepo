export type StableStat = 'us' | 'st';

export interface ConnectionConfig {
  id: string;
  host: string;
  port: number;
  merk_timbangan: string;
  label?: string;
};

export interface Snapshot {
  id: string;
  label: string;
  weightGram: number | null;
  stableStat: StableStat;
  dataLoss: boolean;
  isConnected: boolean;
  isConnecting: boolean;
  isListening: boolean;
  connectionError: string | null;
  displayWeight: string;
};

export type SnapshotsMap = Record<string, Snapshot>;