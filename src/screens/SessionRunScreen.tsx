// Core
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useKeepAwake } from 'expo-keep-awake';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// App
import { useSessions } from '@/app/SessionsProvider';

// Components
import { PrimaryButton } from '@/components/PrimaryButton';
import { TimerDisplay } from '@/components/TimerDisplay';

// Hooks
import { useSound } from '@/hooks/useSound';
import { useTimerEngine } from '@/hooks/useTimerEngine';

// Navigation
import { RootStackParamList } from '@/navigation/RootNavigator';

// Storage
import { defaultSettings, settingsStorage } from '@/storage/settingsStorage';

// Theme
import { useTheme } from '@/theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'SessionRun'>;

const KeepAwakeGate = () => {
  useKeepAwake('box-timer-run');
  return null;
};

export const SessionRunScreen = ({ route, navigation }: Props) => {
  const { theme } = useTheme();
  const { getById } = useSessions();
  const { play } = useSound();
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();

  const session = getById(route.params.sessionId);

  const [prepSeconds, setPrepSeconds] = useState(defaultSettings.prepSeconds);
  const [keepAwakeEnabled, setKeepAwakeEnabled] = useState(defaultSettings.keepScreenAwake);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const settings = await settingsStorage.get();
      if (!mounted) {
        return;
      }
      setPrepSeconds(settings.prepSeconds);
      setKeepAwakeEnabled(settings.keepScreenAwake);
    };

    void load();

    return () => {
      mounted = false;
    };
  }, []);

  const config = useMemo(
    () => ({
      rounds: session?.rounds ?? 1,
      workSeconds: session?.workSeconds ?? 1,
      restSeconds: session?.rounds === 1 ? 0 : session?.restSeconds ?? 1,
      prepSeconds,
    }),
    [prepSeconds, session?.restSeconds, session?.rounds, session?.workSeconds],
  );

  const engine = useTimerEngine({
    config,
    onEvent: (event) => {
      if (!session) {
        return;
      }

      if (event.type === 'phase_started') {
        void play(session.soundId);
      }
    },
  });

  const isCriticalCountdown =
    engine.status === 'running' &&
    (engine.phase === 'work' || engine.phase === 'rest') &&
    engine.remainingSeconds <= 10 &&
    engine.remainingSeconds > 0;
  const isRestPhase = engine.phase === 'rest';
  const isRestCritical = isRestPhase && isCriticalCountdown;
  const isWorkCritical = engine.phase === 'work' && isCriticalCountdown;

  const phaseProgress = useMemo(() => {
    if (engine.phaseDurationSeconds <= 0) {
      return 0;
    }

    const elapsed = engine.phaseDurationSeconds - engine.remainingSeconds;
    const raw = elapsed / engine.phaseDurationSeconds;
    if (raw < 0) {
      return 0;
    }
    if (raw > 1) {
      return 1;
    }
    return raw;
  }, [engine.phaseDurationSeconds, engine.remainingSeconds]);

  const nextPhaseText = useMemo(() => {
    if (!session || engine.status === 'idle' || engine.status === 'finished') return null;
    if (engine.phase === 'prep') return null;
    if (engine.phase === 'work') {
      const isLastRound = engine.currentRound >= session.rounds;
      if (isLastRound || config.restSeconds <= 0) return 'UP NEXT: Finish';
      return `UP NEXT: Rest (${session.restSeconds}s)`;
    }
    if (engine.phase === 'rest') {
      return `UP NEXT: Round ${engine.currentRound + 1} — Work (${session.workSeconds}s)`;
    }
    return null;
  }, [config.restSeconds, engine.currentRound, engine.phase, engine.status, session]);

  const lastTickSecondRef = useRef<number | null>(null);

  useEffect(() => {
    if (
      engine.status !== 'running' ||
      (engine.phase !== 'work' && engine.phase !== 'rest') ||
      engine.phaseStartedAt === null
    ) {
      lastTickSecondRef.current = null;
      return;
    }

    const phaseStartedAt = engine.phaseStartedAt;
    const intervalId = setInterval(() => {
      const elapsed = (Date.now() - phaseStartedAt) / 1000;
      const exactRemaining = engine.phaseDurationSeconds - elapsed;
      const secondMark = Math.ceil(exactRemaining);

      if (secondMark > 10 || secondMark <= 0) {
        return;
      }

      if (lastTickSecondRef.current === secondMark) {
        return;
      }

      lastTickSecondRef.current = secondMark;
      void play('tick', { vibrate: false });
    }, 80);

    return () => {
      clearInterval(intervalId);
      lastTickSecondRef.current = null;
    };
  }, [engine.phase, engine.phaseDurationSeconds, engine.phaseStartedAt, engine.status, play]);

  if (!session) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}> 
        <Text style={{ color: theme.colors.text }}>Session not found</Text>
        <PrimaryButton label="Back" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const showStart = engine.status === 'idle';
  const showPause = engine.status === 'running';
  const showResume = engine.status === 'paused';
  const showRepeat = engine.status === 'finished';
  const showSkipRound = (engine.status === 'running' || engine.status === 'paused') && engine.phase === 'work';
  const showSkipRest = (engine.status === 'running' || engine.status === 'paused') && engine.phase === 'rest';
  const lightModeBase = [theme.colors.background, '#E8F0FF', '#DCE8FF'] as const;
  const lightModeRest = ['#E8F8F0', '#D7F1E4', '#C7EAD8'] as const;
  const lightModeWorkCritical = ['#FFEDEE', '#FFDCDC', '#FFCCCC'] as const;
  const lightModeRestCritical = ['#EAF9F0', '#D4F3E2', '#BEECD4'] as const;

  return (
    <LinearGradient
      colors={
        theme.isDark
          ? isRestCritical
            ? ['#0D2D1F', '#114530', '#1B5D43']
            : isWorkCritical
              ? ['#2D1017', '#3A121C', '#591A27']
              : isRestPhase
                ? ['#0A1D17', '#0F2E24', '#1A4637']
                : [theme.colors.background, '#0A1C3E', '#132446']
          : isRestCritical
            ? [...lightModeRestCritical]
            : isWorkCritical
              ? [...lightModeWorkCritical]
              : isRestPhase
                ? [...lightModeRest]
                : [...lightModeBase]
      }
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, { paddingTop: insets.top + 30 }]}
    >
      {isFocused && keepAwakeEnabled ? <KeepAwakeGate /> : null}

      <View style={styles.headerRow}>
        <PrimaryButton label="Back" variant="secondary" onPress={() => navigation.goBack()} />
        <Text style={[styles.title, { color: theme.colors.text }]} numberOfLines={1}>
          {session.name}
        </Text>
      </View>

      <View style={styles.timerWrap}>
        <TimerDisplay
          phase={engine.phase}
          remainingSeconds={engine.remainingSeconds}
          roundLabel={`Round ${Math.min(engine.currentRound, session.rounds)} / ${session.rounds}`}
          isCritical={isCriticalCountdown}
          phaseProgress={phaseProgress}
          criticalColor={isRestPhase ? '#2FB874' : '#F05454'}
          restColor="#2FB874"
        />
      </View>

      <View style={styles.footerBlock}>
        <View style={styles.bottomButtons}>
          <PrimaryButton label="Stop" variant="secondary" onPress={engine.reset} style={styles.mainControlButton} />

          {showStart ? <PrimaryButton label="Start" onPress={engine.start} style={styles.mainControlButton} /> : null}
          {showPause ? <PrimaryButton label="Pause" onPress={engine.pause} style={styles.mainControlButton} /> : null}
          {showResume ? <PrimaryButton label="Resume" onPress={engine.resume} style={styles.mainControlButton} /> : null}
          {showRepeat ? <PrimaryButton label="Repeat Session" onPress={engine.repeat} style={styles.mainControlButton} /> : null}
        </View>
        {showSkipRound ? (
          <PrimaryButton label="Skip Round (3s)" variant="secondary" onPress={engine.skipRound} />
        ) : null}
        {showSkipRest ? (
          <PrimaryButton label="Skip Rest (3s)" variant="secondary" onPress={engine.skipRest} />
        ) : null}

        {nextPhaseText ? (
          <Text style={[styles.nextText, { color: theme.colors.textMuted }]}>{nextPhaseText}</Text>
        ) : null}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 20,
    justifyContent: 'space-between',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 42 / 2,
    fontWeight: '900',
    textAlign: 'center',
    marginRight: 86,
  },
  timerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerBlock: {
    gap: 16,
  },
  bottomButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  mainControlButton: {
    flex: 1,
    minHeight: 72,
  },
  nextText: {
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
