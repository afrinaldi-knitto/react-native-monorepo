import { ConnectionConfig } from "@/types/scale";

export const TIMBANG_KAIN_SCALES: ConnectionConfig[] = [
  {
    id: 'timbang-1',
    label: 'Timbang 1',
    host: '192.168.21.22',
    port: 100,
    merk_timbangan: 'METTLER',
  },
  {
    id: 'timbang-2',
    label: 'Timbang 2',
    host: '10.0.2.2',
    port: 9101,
    merk_timbangan: 'AND',
  },
  {
    id: 'timbang-3',
    label: 'Timbang 3',
    host: '10.0.2.2',
    port: 9102,
    merk_timbangan: 'METTLER',
  },
  {
    id: 'timbang-4',
    label: 'Timbang 4',
    host: '10.0.2.2',
    port: 9103,
    merk_timbangan: 'AVERY FMT-1',
  },
];
