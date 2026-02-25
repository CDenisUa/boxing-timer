// Core
import React from 'react';
import { StatusBar } from 'expo-status-bar';

// App
import { SessionsProvider } from '@/app/SessionsProvider';

// Navigation
import { RootNavigator } from '@/navigation/RootNavigator';

// Theme
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

const AppContent = () => {
  const { theme } = useTheme();

  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <SessionsProvider>
        <RootNavigator />
      </SessionsProvider>
    </>
  );
};

const App = () => (
  <ThemeProvider>
    <AppContent />
  </ThemeProvider>
);

export default App;
