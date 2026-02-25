// Core
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// App
import { useSessions } from '@/app/SessionsProvider';

// Components
import { PrimaryButton } from '@/components/PrimaryButton';
import { SegmentedControl } from '@/components/SegmentedControl';
import { TimeWheelField } from '@/components/TimeWheelField';

// Hooks
import { soundOptions, useSound } from '@/hooks/useSound';

// Navigation
import { RootStackParamList } from '@/navigation/RootNavigator';

// Storage
import { settingsStorage } from '@/storage/settingsStorage';

// Theme
import { useTheme } from '@/theme/ThemeProvider';

// Types
import { SessionCategory, SoundId } from '@/types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'SessionEditor'>;

const categoryOptions: { label: string; value: SessionCategory }[] = [
  { label: 'Boxing', value: 'boxing' },
  { label: 'Running', value: 'running' },
  { label: 'Custom', value: 'custom' },
];

export const SessionEditorScreen = ({ navigation, route }: Props) => {
  const { theme } = useTheme();
  const { createSession, updateSession, getById } = useSessions();
  const { play } = useSound();
  const insets = useSafeAreaInsets();

  const current = useMemo(() => {
    if (!route.params?.sessionId) {
      return undefined;
    }
    return getById(route.params.sessionId);
  }, [getById, route.params?.sessionId]);

  const [name, setName] = useState(current?.name ?? '');
  const [category, setCategory] = useState<SessionCategory>(current?.category ?? 'boxing');
  const [rounds, setRounds] = useState(current?.rounds ?? 3);
  const [workSeconds, setWorkSeconds] = useState(current?.workSeconds ?? 180);
  const [restSeconds, setRestSeconds] = useState(current?.restSeconds ?? 60);
  const [soundId, setSoundId] = useState<SoundId>(current?.soundId ?? 'boxing-gong');

  useEffect(() => {
    if (current) {
      return;
    }

    let mounted = true;

    const loadDefaultSound = async () => {
      const settings = await settingsStorage.get();
      if (!mounted) {
        return;
      }
      setSoundId(settings.defaultSoundId);
    };

    void loadDefaultSound();

    return () => {
      mounted = false;
    };
  }, [current]);

  const save = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Name is required');
      return;
    }

    if (rounds < 1 || workSeconds < 1 || restSeconds < 1) {
      Alert.alert('Validation', 'Values must be at least 1 second');
      return;
    }

    const draft = {
      name: name.trim(),
      category,
      rounds,
      workSeconds,
      restSeconds,
      soundId,
    };

    if (!current) {
      await createSession(draft);
    } else {
      await updateSession(current.id, draft);
    }

    navigation.goBack();
  };

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { backgroundColor: theme.colors.background, paddingTop: insets.top + 30 },
      ]}
    >
      <View style={styles.headerRow}>
        <PrimaryButton label="Close" variant="secondary" onPress={() => navigation.goBack()} />
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Edit Workout</Text>
        <PrimaryButton label="Save" onPress={save} />
      </View>

      <View style={styles.group}>
        <Text style={[styles.label, { color: theme.colors.textMuted }]}>Session Name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Heavy Bag Drill"
          placeholderTextColor={theme.colors.textMuted}
          style={[
            styles.input,
            {
              color: theme.colors.text,
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.card,
            },
          ]}
        />
      </View>

      <View style={styles.group}>
        <Text style={[styles.label, { color: theme.colors.textMuted }]}>Category</Text>
        <SegmentedControl value={category} onChange={setCategory} options={categoryOptions} maxPerRow={3} />
      </View>

      <View style={[styles.roundsRow, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}> 
        <View>
          <Text style={[styles.roundsLabel, { color: theme.colors.text }]}>Rounds</Text>
          <Text style={[styles.roundsHint, { color: theme.colors.textMuted }]}>Total cycles</Text>
        </View>

        <View style={[styles.stepper, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}> 
          <Pressable
            onPress={() => setRounds((value) => Math.max(1, value - 1))}
            style={[styles.stepBtn, { backgroundColor: theme.colors.surfaceStrong }]}
          >
            <Text style={[styles.stepText, { color: theme.colors.text }]}>-</Text>
          </Pressable>
          <Text style={[styles.roundsValue, { color: theme.colors.text }]}>{rounds}</Text>
          <Pressable
            onPress={() => setRounds((value) => value + 1)}
            style={[styles.stepBtn, { backgroundColor: theme.colors.surfaceStrong }]}
          >
            <Text style={[styles.stepText, { color: theme.colors.text }]}>+</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.timeGrid}>
        <TimeWheelField label="WORK" valueSeconds={workSeconds} onChange={setWorkSeconds} minSeconds={1} />
        <TimeWheelField label="REST" valueSeconds={restSeconds} onChange={setRestSeconds} minSeconds={1} />
      </View>

      <View style={styles.group}>
        <Text style={[styles.label, { color: theme.colors.textMuted }]}>Alert Sound</Text>
        <SegmentedControl
          value={soundId}
          onChange={(next) => {
            setSoundId(next);
            void play(next, { vibrate: false });
          }}
          options={soundOptions.map((option) => ({ label: option.label, value: option.id }))}
          maxPerRow={3}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 48 / 2,
    fontWeight: '900',
    textAlign: 'center',
  },
  group: {
    gap: 8,
  },
  label: {
    fontSize: 34 / 2,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  input: {
    height: 58,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 16,
    fontSize: 34 / 2,
    fontWeight: '700',
  },
  roundsRow: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roundsLabel: {
    fontSize: 40 / 2,
    fontWeight: '800',
  },
  roundsHint: {
    fontSize: 15,
    fontWeight: '600',
  },
  stepper: {
    borderWidth: 1,
    borderRadius: 18,
    minHeight: 62,
    paddingHorizontal: 8,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: 26,
    fontWeight: '700',
  },
  roundsValue: {
    minWidth: 44,
    textAlign: 'center',
    fontSize: 42 / 2,
    fontWeight: '900',
  },
  timeGrid: {
    flexDirection: 'row',
    gap: 12,
  },
});
