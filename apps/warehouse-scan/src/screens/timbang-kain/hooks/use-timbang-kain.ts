import { useTcpScales } from '@/lib/hooks/use-tcp-scales';
import { TIMBANG_KAIN_SCALES } from '../scales.config';

export const useTimbangKain = () => useTcpScales(TIMBANG_KAIN_SCALES);
