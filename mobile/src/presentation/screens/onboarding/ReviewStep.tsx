import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useOnboardingStore, useThemeStore } from '../../stores';
import { getTheme } from '../../theme';

function Field({ label, value, theme }: { label: string; value: string; theme: any }) {
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.fieldValue, { color: theme.colors.text }]}>{value || '—'}</Text>
    </View>
  );
}

export default function ReviewStep() {
  const { draft } = useOnboardingStore();
  const { mode } = useThemeStore();
  const theme = getTheme(mode);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Review</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Please verify your information before submitting
      </Text>

      <View style={[styles.section, { backgroundColor: theme.colors.inputBackground, borderColor: theme.colors.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>Profile</Text>
        <Field label="Full Name" value={draft.profile.fullName} theme={theme} />
        <Field label="Date of Birth" value={draft.profile.dateOfBirth} theme={theme} />
        <Field label="Nationality" value={draft.profile.nationality} theme={theme} />
      </View>

      <View style={[styles.section, { backgroundColor: theme.colors.inputBackground, borderColor: theme.colors.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>Document</Text>
        <Field label="Type" value={draft.document.type} theme={theme} />
        <Field label="Number" value={draft.document.number} theme={theme} />
      </View>

      <View style={[styles.section, { backgroundColor: theme.colors.inputBackground, borderColor: theme.colors.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>Address</Text>
        <Field label="Address" value={draft.address.address} theme={theme} />
        <Field label="City" value={draft.address.city} theme={theme} />
        <Field label="Country" value={draft.address.country} theme={theme} />
      </View>

      <View style={[styles.section, { backgroundColor: theme.colors.inputBackground, borderColor: theme.colors.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>Consents</Text>
        <Field
          label="Terms Accepted"
          value={draft.consents.termsAccepted ? 'Yes' : 'No'}
          theme={theme}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  section: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  field: {
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  fieldValue: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 2,
  },
});
