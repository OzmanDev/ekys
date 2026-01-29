import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  FlatList,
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
  const {
    status,
    submissions,
    submissionCount,
    loading,
    fetch: fetchVerification,
    fetchSubmissions,
  } = useVerificationStore();
  const theme = getTheme(mode);

  useEffect(() => {
    fetchUser();
    fetchVerification();
    fetchSubmissions();
  }, []);

  const renderSubmission = ({ item }: { item: (typeof submissions)[number] }) => {
    const submittedAt = item.submittedAt
      ? new Date(item.submittedAt).toLocaleDateString()
      : 'Unknown date';

    return (
      <View style={[styles.submissionCard, { backgroundColor: theme.colors.surface }]}>
        <View style={styles.submissionHeader}>
          <Text style={[styles.submissionTitle, { color: theme.colors.text }]}>
            {item.document.type.replace(/_/g, ' ')} • {item.document.number}
          </Text>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: statusColors[item.status] }]} />
            <Text style={[styles.statusText, { color: theme.colors.text }]}>
              {item.status.replace(/_/g, ' ')}
            </Text>
          </View>
        </View>
        <Text style={[styles.submissionMeta, { color: theme.colors.textSecondary }]}>
          Submitted {submittedAt}
        </Text>
        <Text style={[styles.submissionMeta, { color: theme.colors.textSecondary }]}>
          {item.profile.fullName} • {item.profile.nationality}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <FlatList
        contentContainerStyle={styles.container}
        data={submissions}
        keyExtractor={(item) => item.id}
        renderItem={renderSubmission}
        ListHeaderComponent={
          <View>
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

            <View style={styles.submissionsHeader}>
              <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
                Submissions
              </Text>
              <Text style={[styles.submissionCount, { color: theme.colors.textSecondary }]}>
                {submissionCount} total
              </Text>
            </View>

            {loading && submissions.length === 0 ? (
              <ActivityIndicator color={theme.colors.primary} />
            ) : submissions.length === 0 ? (
              <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                No submissions yet.
              </Text>
            ) : null}
          </View>
        }
      />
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
  submissionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  submissionCount: {
    fontSize: 13,
    fontWeight: '500',
  },
  submissionCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  submissionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  submissionTitle: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  submissionMeta: {
    fontSize: 13,
    marginTop: 2,
  },
  emptyText: {
    fontSize: 13,
    marginBottom: 12,
  },
});
