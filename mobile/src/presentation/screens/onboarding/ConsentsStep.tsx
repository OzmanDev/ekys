import React from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import { useOnboardingStore, useThemeStore } from '../../stores';
import { getTheme } from '../../theme';

export default function ConsentsStep() {
  const { draft, updateConsents, validationErrors } = useOnboardingStore();
  const { mode } = useThemeStore();
  const theme = getTheme(mode);

  const getFieldError = (field: string) => {
    return validationErrors.find((e) => e.field === field)?.message || null;
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Consents</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Please review and accept the terms
      </Text>

      <View style={[styles.card, { backgroundColor: theme.colors.inputBackground, borderColor: theme.colors.border }]}>
        <Text style={[styles.termsText, { color: theme.colors.textSecondary }]}>
          By accepting, you agree to our Terms of Service and Privacy Policy.
          Your data will be processed in accordance with applicable regulations
          for identity verification purposes.
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={[styles.label, { color: theme.colors.text }]}>
          I accept the Terms and Conditions
        </Text>
        <Switch
          value={draft.consents.termsAccepted}
          onValueChange={(value) => updateConsents({ termsAccepted: value })}
          trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
        />
      </View>
      {getFieldError('termsAccepted') && (
        <Text style={styles.errorText}>{getFieldError('termsAccepted')}</Text>
      )}
    </View>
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
  card: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
    marginBottom: 24,
  },
  termsText: {
    fontSize: 14,
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
    marginRight: 12,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 8,
  },
});
