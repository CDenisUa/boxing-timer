// Core
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

// App
import { useSessions } from '@/app/SessionsProvider';

// Components
import { NumberField } from '@/components/NumberField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { SegmentedControl } from '@/components/SegmentedControl';

// Hooks
import { soundOptions, useSound } from '@/hooks/useSound';

// Navigation
import { RootStackParamList } from '@/navigation/RootNavigator';

// Storage
import { defaultSettings, settingsStorage } from '@/storage/settingsStorage';

// Theme
import { useTheme } from '@/theme/ThemeProvider';

// Types
import { ThemeMode } from '@/types/models';

const themeOptions: { label: string; value: ThemeMode }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export const SettingsScreen = ({ navigation }: Props) => {
  const { theme, mode, setMode } = useTheme();
  const { applySoundToAll } = useSessions();
  const { play } = useSound();
  const [defaultSoundId, setDefaultSoundId] = useState(defaultSettings.defaultSoundId);
  const [keepScreenAwake, setKeepScreenAwake] = useState(defaultSettings.keepScreenAwake);
  const [prepSeconds, setPrepSeconds] = useState(defaultSettings.prepSeconds);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const settings = await settingsStorage.get();
      if (!mounted) {
        return;
      }

      setDefaultSoundId(settings.defaultSoundId);
      setKeepScreenAwake(settings.keepScreenAwake);
      setPrepSeconds(settings.prepSeconds);
    };

    void load();

    return () => {
      mounted = false;
    };
  }, []);

  const save = async () => {
    if (prepSeconds < 0) {
      Alert.alert('Validation', 'Prep countdown must be 0 or more');
      return;
    }

    await settingsStorage.save({
      themeMode: mode,
      defaultSoundId,
      keepScreenAwake,
      prepSeconds,
    });
    await applySoundToAll(defaultSoundId);

    navigation.navigate('SessionsList');
  };

  const soundSegmentOptions = useMemo(
    () => soundOptions.map((option) => ({ label: option.label, value: option.id })),
    [],
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}> 
      <View style={styles.group}>
        <Text style={[styles.label, { color: theme.colors.textMuted }]}>Theme</Text>
        <SegmentedControl
          value={mode}
          onChange={(next) => void setMode(next)}
          options={themeOptions}
          maxPerRow={3}
        />
      </View>

      <View style={styles.group}>
        <Text style={[styles.label, { color: theme.colors.textMuted }]}>Default Sound</Text>
        <SegmentedControl
          value={defaultSoundId}
          onChange={(next) => {
            setDefaultSoundId(next);
            void play(next, { vibrate: false });
          }}
          options={soundSegmentOptions}
          maxPerRow={3}
        />
      </View>

      <NumberField label="Prep countdown (seconds)" value={prepSeconds} onChange={setPrepSeconds} min={0} />

      <View style={[styles.switchRow, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}> 
        <Text style={{ color: theme.colors.text, fontWeight: '600' }}>Keep screen awake</Text>
        <Switch value={keepScreenAwake} onValueChange={setKeepScreenAwake} />
      </View>

      <PrimaryButton label="Save Settings" onPress={save} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 14,
  },
  group: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  switchRow: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
