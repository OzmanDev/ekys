import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useOnboardingStore, useThemeStore } from '../../stores';
import { getTheme } from '../../theme';

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function ProfileStep() {
  const { draft, updateProfile, validationErrors } = useOnboardingStore();
  const { mode } = useThemeStore();
  const theme = getTheme(mode);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const dateValue = draft.profile.dateOfBirth
    ? new Date(draft.profile.dateOfBirth)
    : new Date(2000, 0, 1);

  const getFieldError = (field: string) => {
    return validationErrors.find((e) => e.field === field)?.message || null;
  };

  const onDateChange = (_event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      updateProfile({ dateOfBirth: formatDate(selectedDate) });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Profile</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Tell us about yourself
      </Text>

      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Full Name</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.inputBackground,
            color: theme.colors.text,
            borderColor: getFieldError('fullName') ? '#EF4444' : theme.colors.border,
          },
        ]}
        value={draft.profile.fullName}
        onChangeText={(text) => updateProfile({ fullName: text })}
        placeholder="Jane Doe"
        placeholderTextColor={theme.colors.textSecondary}
      />
      {getFieldError('fullName') && (
        <Text style={styles.errorText}>{getFieldError('fullName')}</Text>
      )}

      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Date of Birth</Text>
      <TouchableOpacity
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.inputBackground,
            borderColor: getFieldError('dateOfBirth') ? '#EF4444' : theme.colors.border,
          },
        ]}
        onPress={() => setShowDatePicker(true)}
      >
        <Text
          style={{
            fontSize: 16,
            color: draft.profile.dateOfBirth ? theme.colors.text : theme.colors.textSecondary,
          }}
        >
          {draft.profile.dateOfBirth || 'Select date of birth'}
        </Text>
      </TouchableOpacity>
      {getFieldError('dateOfBirth') && (
        <Text style={styles.errorText}>{getFieldError('dateOfBirth')}</Text>
      )}

      {showDatePicker && (
        <View>
          <DateTimePicker
            value={dateValue}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={new Date()}
            minimumDate={new Date(1900, 0, 1)}
            onChange={onDateChange}
          />
          {Platform.OS === 'ios' && (
            <TouchableOpacity
              style={[styles.doneButton, { backgroundColor: theme.colors.primary }]}
              onPress={() => {
                if (!draft.profile.dateOfBirth) {
                  updateProfile({ dateOfBirth: formatDate(dateValue) });
                }
                setShowDatePicker(false);
              }}
            >
              <Text style={[styles.doneButtonText, { color: theme.colors.primaryText }]}>Done</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Nationality</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.inputBackground,
            color: theme.colors.text,
            borderColor: getFieldError('nationality') ? '#EF4444' : theme.colors.border,
          },
        ]}
        value={draft.profile.nationality}
        onChangeText={(text) => updateProfile({ nationality: text })}
        placeholder="US"
        placeholderTextColor={theme.colors.textSecondary}
      />
      {getFieldError('nationality') && (
        <Text style={styles.errorText}>{getFieldError('nationality')}</Text>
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
  doneButton: {
    alignSelf: 'flex-end',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginBottom: 16,
  },
  doneButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
