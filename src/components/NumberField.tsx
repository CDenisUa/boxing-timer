// Core
import { memo, useCallback } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

// Theme
import { useTheme } from '@/theme/ThemeProvider';

type Props = {
  label: string;
  value: number;
  onChange: (next: number) => void;
  min?: number;
};

const NumberFieldComponent = ({ label, value, onChange, min = 1 }: Props) => {
  const { theme } = useTheme();

  const handleChange = useCallback(
    (text: string) => {
      const parsed = Number.parseInt(text, 10);
      if (Number.isNaN(parsed)) {
        onChange(min);
        return;
      }

      onChange(Math.max(min, parsed));
    },
    [min, onChange],
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}> 
      <Text style={[styles.label, { color: theme.colors.textMuted }]}>{label}</Text>
      <TextInput
        keyboardType="number-pad"
        value={String(value)}
        onChangeText={handleChange}
        style={[
          styles.input,
          {
            color: theme.colors.text,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surface,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontSize: 20,
    fontWeight: '700',
  },
});

export const NumberField = memo(NumberFieldComponent);
