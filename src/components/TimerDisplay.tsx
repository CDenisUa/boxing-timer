// Core
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

// Components
import { SemiCircularProgress } from '@/components/SemiCircularProgress';

// Theme
import { useTheme } from '@/theme/ThemeProvider';

// Types
import { TimerPhase } from '@/types/models';

type Props = {
  phase: TimerPhase;
  remainingSeconds: number;
  roundLabel: string;
  isCritical?: boolean;
  phaseProgress?: number;
  criticalColor?: string;
  restColor?: string;
};

const phaseLabel: Record<TimerPhase, string> = {
  prep: 'GET READY',
  work: 'WORK',
  rest: 'REST',
  finished: 'FINISHED',
};

const toClockParts = (totalSeconds: number) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  return {
    hrs: hrs.toString().padStart(2, '0'),
    mins: mins.toString().padStart(2, '0'),
    secs: secs.toString().padStart(2, '0'),
  };
};

const TimerDisplayComponent = ({
  phase,
  remainingSeconds,
  roundLabel,
  isCritical = false,
  phaseProgress = 0,
  criticalColor = '#F05454',
  restColor = '#2FB874',
}: Props) => {
  const { theme } = useTheme();
  const parts = toClockParts(remainingSeconds);
  const phaseColor = isCritical
    ? criticalColor
    : phase === 'work'
      ? theme.colors.primary
      : phase === 'rest'
        ? restColor
        : theme.colors.textMuted;
  const secondColor = isCritical ? criticalColor : phase === 'rest' ? restColor : theme.colors.primary;
  const cardBorder = isCritical ? criticalColor : theme.colors.border;
  const roundBorder = isCritical ? criticalColor : theme.colors.border;
  const roundBackground = isCritical ? `${criticalColor}22` : theme.colors.surface;

  return (
    <View style={styles.container}>
      {(phase === 'work' || phase === 'rest') && (
        <View style={styles.progressWrap}>
          <SemiCircularProgress
            progress={phaseProgress}
            color={phaseColor}
            trackColor={theme.colors.surfaceMuted}
            size={270}
            strokeWidth={11}
          />
        </View>
      )}
      <Text style={[styles.phase, { color: phaseColor }]}>
        {phaseLabel[phase]}
      </Text>

      <View style={styles.clockRow}>
        <View style={[styles.timeCard, { borderColor: cardBorder }]}>
          <Text style={[styles.timeValue, { color: theme.colors.text }]}>{parts.hrs}</Text>
          <Text style={[styles.unit, { color: theme.colors.textMuted }]}>HRS</Text>
        </View>

        <Text style={[styles.dot, { color: theme.colors.textMuted }]}>:</Text>

        <View style={[styles.timeCard, { borderColor: cardBorder }]}>
          <Text style={[styles.timeValue, { color: theme.colors.text }]}>{parts.mins}</Text>
          <Text style={[styles.unit, { color: theme.colors.textMuted }]}>MIN</Text>
        </View>

        <Text style={[styles.dot, { color: theme.colors.textMuted }]}>:</Text>

        <View style={[styles.timeCard, { borderColor: cardBorder }]}>
          <Text style={[styles.timeValue, { color: secondColor }]}>{parts.secs}</Text>
          <Text style={[styles.unit, { color: theme.colors.textMuted }]}>SEC</Text>
        </View>
      </View>

      <View style={[styles.roundPill, { backgroundColor: roundBackground, borderColor: roundBorder }]}>
        <Text style={[styles.roundText, { color: theme.colors.text }]}>{roundLabel}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 22,
  },
  progressWrap: {
    marginBottom: -18,
  },
  phase: {
    fontSize: 84 / 2,
    fontWeight: '900',
    letterSpacing: 1.8,
  },
  clockRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  timeCard: {
    width: 104,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 4,
    shadowColor: '#BFD2FF',
    shadowOpacity: 0.14,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 12,
  },
  timeValue: {
    fontSize: 80 / 2,
    fontWeight: '900',
  },
  unit: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  dot: {
    fontSize: 40,
    lineHeight: 40,
    marginTop: -10,
  },
  roundPill: {
    minHeight: 54,
    borderRadius: 27,
    borderWidth: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundText: {
    fontSize: 38 / 2,
    fontWeight: '800',
  },
});

export const TimerDisplay = memo(TimerDisplayComponent);
