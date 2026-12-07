import {StyleSheet} from 'react-native';
import {colors} from '@knitto/styles';

export const SCALE_PANEL_HEIGHT = 400;

export type ScalePanelStatus = 'disconnected' | 'mismatch' | 'match';

export const SCALE_PANEL_STATUS_PROGRESS: Record<ScalePanelStatus, number> = {
  disconnected: 0,
  mismatch: 1,
  match: 2,
};

export const SCALE_PANEL_STATUS_COLORS = [
  colors['scale-yellow-100'],
  colors['scale-red-100'],
  colors['scale-green-100'],
] as const;

export const PANEL_COLOR_ANIMATION_MS = 300;

const roundKg = (kg: number): number => Math.round(kg * 100) / 100;

export const getScalePanelStatus = (
  isConnected: boolean,
  isLoading: boolean,
  weightGram: number | null,
  actualWeightKg: number,
): ScalePanelStatus => {
  if (isLoading || !isConnected || weightGram == null) {
    return 'disconnected';
  }

  const weightKg = roundKg(weightGram / 1000);
  const actualKg = roundKg(actualWeightKg);

  return weightKg === actualKg ? 'match' : 'mismatch';
};

export const styles = StyleSheet.create({
  panel: {
    width: '100%',
    height: SCALE_PANEL_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  label: {
    color: colors['white-100'],
    marginBottom: 16,
    textAlign: 'center',
  },
  weight: {
    color: colors['white-100'],
    fontSize: 64,
    lineHeight: 72,
    fontFamily: 'OpenSans-Regular',
    textAlign: 'center',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
