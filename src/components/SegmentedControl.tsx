// Core
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Theme
import { useTheme } from '@/theme/ThemeProvider';

type Option<T extends string> = {
  label: string;
  value: T;
};

type Props<T extends string> = {
  value: T;
  onChange: (next: T) => void;
  options: Option<T>[];
  maxPerRow?: number;
};

function SegmentedControlComponent<T extends string>({
  value,
  onChange,
  options,
  maxPerRow = 3,
}: Props<T>) {
  const { theme } = useTheme();
  const perRow = Math.max(1, Math.min(4, maxPerRow));
  const rows: Option<T>[][] = [];

  for (let index = 0; index < options.length; index += perRow) {
    rows.push(options.slice(index, index + perRow));
  }

  return (
    <View style={[styles.container, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
      {rows.map((row, rowIndex) => (
        <View key={`row-${rowIndex}`} style={styles.row}>
          {row.map((option) => {
            const active = option.value === value;

            return (
              <Pressable
                key={option.value}
                onPress={() => onChange(option.value)}
                style={[
                  styles.option,
                  {
                    backgroundColor: active ? theme.colors.primary : 'transparent',
                    borderColor: active ? 'transparent' : theme.colors.border,
                  },
                ]}
              >
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={[
                    styles.text,
                    {
                      color: active ? theme.colors.primaryText : theme.colors.textMuted,
                    },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
          {row.length < perRow
            ? Array.from({ length: perRow - row.length }).map((_, fillerIndex) => (
                <View key={`filler-${rowIndex}-${fillerIndex}`} style={styles.filler} />
              ))
            : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 4,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  option: {
    flex: 1,
    minHeight: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  filler: {
    flex: 1,
  },
  text: {
    fontWeight: '700',
    fontSize: 15,
  },
});

export const SegmentedControl = memo(SegmentedControlComponent) as typeof SegmentedControlComponent;
