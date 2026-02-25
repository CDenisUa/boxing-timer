// Core
import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Screens
import { SessionEditorScreen } from '@/screens/SessionEditorScreen';
import { SessionRunScreen } from '@/screens/SessionRunScreen';
import { SessionsListScreen } from '@/screens/SessionsListScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';

// Theme
import { useTheme } from '@/theme/ThemeProvider';

export type RootStackParamList = {
  SessionsList: undefined;
  SessionEditor: { sessionId?: string } | undefined;
  SessionRun: { sessionId: string };
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  const { theme } = useTheme();

  return (
    <NavigationContainer
      theme={
        theme.isDark
          ? {
              ...DarkTheme,
              colors: {
                ...DarkTheme.colors,
                background: theme.colors.background,
                card: theme.colors.card,
                border: theme.colors.border,
                text: theme.colors.text,
                primary: theme.colors.primary,
              },
            }
          : {
              ...DefaultTheme,
              colors: {
                ...DefaultTheme.colors,
                background: theme.colors.background,
                card: theme.colors.card,
                border: theme.colors.border,
                text: theme.colors.text,
                primary: theme.colors.primary,
              },
            }
      }
    >
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.card },
          headerTintColor: theme.colors.text,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen
          name="SessionsList"
          component={SessionsListScreen}
          options={{ title: 'Sessions', headerShown: false }}
        />
        <Stack.Screen
          name="SessionEditor"
          component={SessionEditorScreen}
          options={{ title: 'Edit Session', headerShown: false }}
        />
        <Stack.Screen
          name="SessionRun"
          component={SessionRunScreen}
          options={{ title: 'Run Session', headerShown: false }}
        />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
