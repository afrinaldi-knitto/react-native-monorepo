import React, {useEffect, useRef} from 'react';
import {Animated} from 'react-native';
import CountingText from '@knitto/ui/counting-text';
import Typography from '@knitto/ui/typography';
import ScalePanelLoading from './scale-panel-loading';
import {
  getScalePanelStatus,
  PANEL_COLOR_ANIMATION_MS,
  SCALE_PANEL_STATUS_COLORS,
  SCALE_PANEL_STATUS_PROGRESS,
  styles,
} from './scale-panel-styles';

type ScalePanelProps = {
  label: string;
  weightGram: number | null;
  isLoading: boolean;
  isConnected: boolean;
  actualWeightKg: number;
};

const ScalePanel = ({
  label,
  weightGram,
  isLoading,
  isConnected,
  actualWeightKg,
}: ScalePanelProps) => {
  const weightKg = weightGram != null ? weightGram / 1000 : null;
  const panelStatus = getScalePanelStatus(
    isConnected,
    isLoading,
    weightGram,
    actualWeightKg,
  );
  const statusProgress = useRef(
    new Animated.Value(SCALE_PANEL_STATUS_PROGRESS[panelStatus]),
  ).current;

  useEffect(() => {
    Animated.timing(statusProgress, {
      toValue: SCALE_PANEL_STATUS_PROGRESS[panelStatus],
      duration: PANEL_COLOR_ANIMATION_MS,
      useNativeDriver: false,
    }).start();
  }, [panelStatus, statusProgress]);

  const animatedPanelStyle = {
    backgroundColor: statusProgress.interpolate({
      inputRange: [0, 1, 2],
      outputRange: [...SCALE_PANEL_STATUS_COLORS],
    }),
  };

  return (
    <Animated.View style={[styles.panel, animatedPanelStyle]}>
      <Typography size="headlineSmall" style={styles.label}>
        {label}
      </Typography>
      <CountingText
        value={weightKg}
        decimalPlaces={2}
        size="displayLarge"
        style={styles.weight}
        paused={isLoading}
        throttleMs={200}
        duration={250}
      />
      {isLoading ? <ScalePanelLoading /> : null}
    </Animated.View>
  );
};

export default ScalePanel;
