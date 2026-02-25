// Core
import React, { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// App
import { useSessions } from '@/app/SessionsProvider';

// Components
import { SessionCard } from '@/components/SessionCard';

// Navigation
import { RootStackParamList } from '@/navigation/RootNavigator';

// Theme
import { useTheme } from '@/theme/ThemeProvider';

// Types
import { SessionCategory } from '@/types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'SessionsList'>;

type FilterValue = 'all' | SessionCategory;

const filters: { label: string; value: FilterValue }[] = [
  { label: 'All', value: 'all' },
  { label: 'Boxing', value: 'boxing' },
  { label: 'Running', value: 'running' },
  { label: 'Custom', value: 'custom' },
];

export const SessionsListScreen = ({ navigation }: Props) => {
  const { theme } = useTheme();
  const { sessions, isLoading, deleteSession } = useSessions();
  const insets = useSafeAreaInsets();

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sessions.filter((session) => {
      if (activeFilter !== 'all' && session.category !== activeFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      return session.name.toLowerCase().includes(query);
    });
  }, [activeFilter, search, sessions]);

  const renderItem = useCallback(
    ({ item }: { item: (typeof filtered)[number] }) => (
      <SessionCard
        session={item}
        onPress={() => navigation.navigate('SessionRun', { sessionId: item.id })}
        onEdit={() => navigation.navigate('SessionEditor', { sessionId: item.id })}
        onDelete={() => {
          Alert.alert('Delete Session', `Delete "${item.name}"?`, [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => {
                void deleteSession(item.id);
              },
            },
          ]);
        }}
      />
    ),
    [deleteSession, navigation],
  );

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top + 30 }]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.title, { color: theme.colors.text }]}>My Sessions</Text>
        <Pressable onPress={() => navigation.navigate('Settings')} style={styles.settingsBtn}>
          <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>Settings</Text>
        </Pressable>
      </View>

      <View style={[styles.searchBox, { borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceStrong }]}> 
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search saved workouts..."
          placeholderTextColor={theme.colors.textMuted}
          style={[styles.searchInput, { color: theme.colors.text }]}
        />
      </View>

      <View style={styles.filterRow}>
        {filters.map((filter) => {
          const active = activeFilter === filter.value;
          return (
            <Pressable
              key={filter.value}
              onPress={() => setActiveFilter(filter.value)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? theme.colors.primary : theme.colors.surface,
                  borderColor: active ? 'transparent' : theme.colors.border,
                },
              ]}
            >
              <Text style={{ color: active ? theme.colors.primaryText : theme.colors.textMuted, fontWeight: '700' }}>
                {filter.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: theme.colors.textMuted }]}>
            {isLoading ? 'Loading...' : 'No sessions found'}
          </Text>
        }
      />

      <Pressable
        onPress={() => navigation.navigate('SessionEditor')}
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
      >
        <Text style={{ color: theme.colors.primaryText, fontSize: 36, lineHeight: 36 }}>+</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  settingsBtn: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  title: {
    fontSize: 44 / 2,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  searchBox: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  searchInput: {
    height: 52,
    fontSize: 18,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  filterChip: {
    borderWidth: 1,
    borderRadius: 20,
    minHeight: 42,
    minWidth: 86,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  listContent: {
    gap: 12,
    paddingBottom: 104,
  },
  empty: {
    textAlign: 'center',
    marginTop: 44,
    fontSize: 15,
  },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 24,
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1E63EC',
    shadowOpacity: 0.45,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 12,
    elevation: 10,
  },
});
