import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { useOnboardingStore, useThemeStore } from '../../stores';
import { getTheme } from '../../theme';

export default function AddressStep() {
  const { draft, updateAddress, validationErrors } = useOnboardingStore();
  const { mode } = useThemeStore();
  const theme = getTheme(mode);

  const getFieldError = (field: string) => {
    return validationErrors.find((e) => e.field === field)?.message || null;
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Address</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Your residential address
      </Text>

      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Address</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.inputBackground,
            color: theme.colors.text,
            borderColor: getFieldError('address') ? '#EF4444' : theme.colors.border,
          },
        ]}
        value={draft.address.address}
        onChangeText={(text) => updateAddress({ address: text })}
        placeholder="123 Main Street"
        placeholderTextColor={theme.colors.textSecondary}
      />
      {getFieldError('address') && (
        <Text style={styles.errorText}>{getFieldError('address')}</Text>
      )}

      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>City</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.inputBackground,
            color: theme.colors.text,
            borderColor: getFieldError('city') ? '#EF4444' : theme.colors.border,
          },
        ]}
        value={draft.address.city}
        onChangeText={(text) => updateAddress({ city: text })}
        placeholder="New York"
        placeholderTextColor={theme.colors.textSecondary}
      />
      {getFieldError('city') && (
        <Text style={styles.errorText}>{getFieldError('city')}</Text>
      )}

      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Country</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.inputBackground,
            color: theme.colors.text,
            borderColor: getFieldError('country') ? '#EF4444' : theme.colors.border,
          },
        ]}
        value={draft.address.country}
        onChangeText={(text) => updateAddress({ country: text })}
        placeholder="US"
        placeholderTextColor={theme.colors.textSecondary}
      />
      {getFieldError('country') && (
        <Text style={styles.errorText}>{getFieldError('country')}</Text>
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
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    marginBottom: 8,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '500',
    marginTop: -4,
    marginBottom: 12,
  },
});
