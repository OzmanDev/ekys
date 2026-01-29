import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View, Text, StyleSheet } from 'react-native';
import { useAuthStore, useThemeStore, useOnboardingStore } from '../stores';
import { getTheme } from '../theme';
import { RootStackParamList } from '../types';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { status, restoreSession, error } = useAuthStore();
  const { mode, restore: restoreTheme } = useThemeStore();
  const { restore: restoreOnboarding } = useOnboardingStore();
  const theme = getTheme(mode);

  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    async function init() {
      await Promise.all([restoreSession(), restoreTheme(), restoreOnboarding()]);
      setIsReady(true);
    }
    init();
  }, []);

  if (!isReady) {
    return (
      <View style={[styles.loading, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const isAuthenticated = status === 'logged_in';
  const isExpired = status === 'expired';

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>

      {/* Session expired overlay */}
      {isExpired && (
        <View style={styles.expiredOverlay}>
          <View style={[styles.expiredCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.expiredTitle, { color: theme.colors.error }]}>
              Session Expired
            </Text>
            <Text style={[styles.expiredMessage, { color: theme.colors.textSecondary }]}>
              {error || 'Your session has expired. Please log in again.'}
            </Text>
          </View>
        </View>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  expiredOverlay: {
    position: 'absolute',
    top: 100,
    left: 24,
    right: 24,
  },
  expiredCard: {
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  expiredTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  expiredMessage: {
    fontSize: 14,
    lineHeight: 20,
  },
});
