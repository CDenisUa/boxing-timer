// Core
import { memo, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';

// Components
import { PrimaryButton } from '@/components/PrimaryButton';

// Theme
import { useTheme } from '@/theme/ThemeProvider';

type Props = {
  label: string;
  valueSeconds: number;
  onChange: (nextSeconds: number) => void;
  minSeconds?: number;
  maxMinutes?: number;
};

const toParts = (totalSeconds: number) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  return {
    minutes: Math.floor(safe / 60),
    seconds: safe % 60,
  };
};

const toSeconds = (minutes: number, seconds: number) => minutes * 60 + seconds;

const pad2 = (value: number) => value.toString().padStart(2, '0');

const TimeWheelFieldComponent = ({
  label,
  valueSeconds,
  onChange,
  minSeconds = 1,
  maxMinutes = 99,
}: Props) => {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);

  const initial = useMemo(() => {
    const parts = toParts(valueSeconds);
    return {
      minutes: Math.min(maxMinutes, parts.minutes),
      seconds: parts.seconds,
    };
  }, [maxMinutes, valueSeconds]);

  const [minutes, setMinutes] = useState(initial.minutes);
  const [seconds, setSeconds] = useState(initial.seconds);

  const timeText = `${pad2(initial.minutes)}:${pad2(initial.seconds)}`;

  const minuteOptions = useMemo(() => Array.from({ length: maxMinutes + 1 }, (_, i) => i), [maxMinutes]);
  const secondOptions = useMemo(() => Array.from({ length: 60 }, (_, i) => i), []);

  const handleOpen = () => {
    setMinutes(initial.minutes);
    setSeconds(initial.seconds);
    setOpen(true);
  };

  const handleApply = () => {
    const next = Math.max(minSeconds, toSeconds(minutes, seconds));
    onChange(next);
    setOpen(false);
  };

  return (
    <>
      <Pressable
        onPress={handleOpen}
        style={[styles.field, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
      >
        <Text style={[styles.label, { color: theme.colors.textMuted }]}>{label}</Text>
        <Text style={[styles.value, { color: theme.colors.text }]}>{timeText}</Text>
        <Text style={[styles.hint, { color: theme.colors.textMuted }]}>Tap to set</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}> 
            <Text style={[styles.sheetTitle, { color: theme.colors.text }]}>{label}</Text>

            <View style={styles.wheelsRow}>
              <View style={styles.wheelBlock}>
                <Text style={[styles.wheelLabel, { color: theme.colors.textMuted }]}>MIN</Text>
                <Picker
                  selectedValue={minutes}
                  onValueChange={(value: number) => setMinutes(value)}
                  itemStyle={{ color: theme.colors.text }}
                >
                  {minuteOptions.map((value) => (
                    <Picker.Item key={value} label={pad2(value)} value={value} />
                  ))}
                </Picker>
              </View>

              <View style={styles.wheelBlock}>
                <Text style={[styles.wheelLabel, { color: theme.colors.textMuted }]}>SEC</Text>
                <Picker
                  selectedValue={seconds}
                  onValueChange={(value: number) => setSeconds(value)}
                  itemStyle={{ color: theme.colors.text }}
                >
                  {secondOptions.map((value) => (
                    <Picker.Item key={value} label={pad2(value)} value={value} />
                  ))}
                </Picker>
              </View>
            </View>

            <View style={styles.actions}>
              <PrimaryButton label="Cancel" variant="secondary" onPress={() => setOpen(false)} style={styles.actionBtn} />
              <PrimaryButton label="Apply" onPress={handleApply} style={styles.actionBtn} />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  field: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    gap: 8,
  },
  label: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  value: {
    fontSize: 30,
    fontWeight: '900',
  },
  hint: {
    fontSize: 12,
    fontWeight: '600',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 18,
  },
  sheet: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 16,
    gap: 14,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
  },
  wheelsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  wheelBlock: {
    flex: 1,
  },
  wheelLabel: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
  },
});

export const TimeWheelField = memo(TimeWheelFieldComponent);
