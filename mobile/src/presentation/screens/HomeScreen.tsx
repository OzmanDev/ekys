import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuthStore, useThemeStore, useVerificationStore } from '../stores';
import { getTheme } from '../theme';
import { RootStackParamList, VerificationStatusType } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

const statusColors: Record<VerificationStatusType, string> = {
  NOT_STARTED: '#6B7280',
  IN_PROGRESS: '#D97706',
  APPROVED: '#16A34A',
  REJECTED: '#DC2626',
  MANUAL_REVIEW: '#7C3AED',
};

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user, fetchUser } = useAuthStore();
  const { mode } = useThemeStore();
  const { status, loading, fetch: fetchVerification } = useVerificationStore();
  const theme = getTheme(mode);

  useEffect(() => {
    fetchUser();
    fetchVerification();
  }, []);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <View style={styles.container}>
        <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            Welcome
          </Text>
          <Text style={[styles.name, { color: theme.colors.text }]}>
            {user?.fullName || 'Loading...'}
          </Text>
          <Text style={[styles.email, { color: theme.colors.textSecondary }]}>
            {user?.email || ''}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            Verification Status
          </Text>
          {loading ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : (
            <View style={styles.statusRow}>
              <View
                style={[styles.statusDot, { backgroundColor: statusColors[status] }]}
              />
              <Text style={[styles.statusText, { color: theme.colors.text }]}>
                {status.replace(/_/g, ' ')}
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.colors.primary }]}
          onPress={() => navigation.navigate('Onboarding')}
        >
          <Text style={[styles.buttonText, { color: theme.colors.primaryText }]}>
            {status === 'NOT_STARTED' ? 'Start Onboarding' : 'View Onboarding'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.secondaryButton, { borderColor: theme.colors.border }]}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={[styles.secondaryButtonText, { color: theme.colors.text }]}>
            Settings
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 24,
  },
  card: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
  },
  email: {
    fontSize: 14,
    marginTop: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '500',
  },
  button: {
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
