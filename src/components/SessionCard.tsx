// Core
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Components
import { PrimaryButton } from '@/components/PrimaryButton';

// Theme
import { useTheme } from '@/theme/ThemeProvider';

// Types
import { Session } from '@/types/models';

// Utils
import { formatSecondsToClock } from '@/utils/timeFormat';

type Props = {
  session: Session;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

const categoryTone = {
  boxing: '#2E65E8',
  running: '#8A5DE8',
  custom: '#2AB58D',
} as const;

const SessionCardComponent = ({ session, onPress, onEdit, onDelete }: Props) => {
  const { theme } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
    >
      <View style={styles.headerRow}>
        <View style={[styles.iconBox, { backgroundColor: theme.colors.surfaceStrong }]}> 
          <View style={[styles.iconDot, { backgroundColor: categoryTone[session.category] }]} />
        </View>
        <View style={styles.headText}>
          <Text style={[styles.name, { color: theme.colors.text }]} numberOfLines={1}>
            {session.name}
          </Text>
          <Text numberOfLines={1} style={[styles.meta, { color: theme.colors.textMuted }]}>
            {session.category.toUpperCase()} • {session.rounds} ROUNDS
          </Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}> 
          <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>WORK</Text>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>{formatSecondsToClock(session.workSeconds)}</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}> 
          <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>REST</Text>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>{formatSecondsToClock(session.restSeconds)}</Text>
        </View>

        <View style={styles.startButtonWrap}>
          <PrimaryButton label="Start" onPress={onPress} />
        </View>
      </View>
      <View style={styles.actionsRow}>
        <View style={styles.actionButton}>
          <PrimaryButton label="Edit" variant="secondary" onPress={onEdit} />
        </View>
        <View style={styles.actionButton}>
          <PrimaryButton label="Delete" variant="danger" onPress={onDelete} />
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 16,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  headText: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 32 / 2,
    fontWeight: '800',
  },
  meta: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    padding: 10,
    gap: 4,
    minHeight: 76,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  statValue: {
    fontSize: 34 / 2,
    fontWeight: '800',
  },
  startButtonWrap: {
    width: 120,
    justifyContent: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  actionButton: {
    flex: 1,
    minWidth: 130,
  },
});

export const SessionCard = memo(SessionCardComponent);
