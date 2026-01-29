import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
} from 'react-native';
import { useOnboardingStore, useThemeStore } from '../../stores';
import { getTheme } from '../../theme';

const DOCUMENT_TYPES = [
  { value: 'passport', label: 'Passport' },
  { value: 'national_id', label: 'National ID' },
  { value: 'drivers_license', label: "Driver's License" },
];

export default function DocumentStep() {
  const { draft, updateDocument, validationErrors } = useOnboardingStore();
  const { mode } = useThemeStore();
  const theme = getTheme(mode);
  const [showDropdown, setShowDropdown] = useState(false);

  const selectedLabel =
    DOCUMENT_TYPES.find((t) => t.value === draft.document.type)?.label || '';

  const getFieldError = (field: string) => {
    return validationErrors.find((e) => e.field === field)?.message || null;
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Document</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Provide your identification document details
      </Text>

      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Document Type</Text>
      <TouchableOpacity
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.inputBackground,
            borderColor: getFieldError('type') ? '#EF4444' : theme.colors.border,
          },
        ]}
        onPress={() => setShowDropdown(true)}
      >
        <Text
          style={{
            fontSize: 16,
            color: selectedLabel ? theme.colors.text : theme.colors.textSecondary,
          }}
        >
          {selectedLabel || 'Select document type'}
        </Text>
      </TouchableOpacity>
      {getFieldError('type') && (
        <Text style={styles.errorText}>{getFieldError('type')}</Text>
      )}

      <Modal visible={showDropdown} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowDropdown(false)}
        >
          <View
            style={[
              styles.dropdown,
              { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
            ]}
          >
            <Text style={[styles.dropdownTitle, { color: theme.colors.text }]}>
              Select Document Type
            </Text>
            <FlatList
              data={DOCUMENT_TYPES}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.dropdownItem,
                    draft.document.type === item.value && {
                      backgroundColor: theme.colors.primary + '15',
                    },
                  ]}
                  onPress={() => {
                    updateDocument({ type: item.value });
                    setShowDropdown(false);
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownItemText,
                      {
                        color:
                          draft.document.type === item.value
                            ? theme.colors.primary
                            : theme.colors.text,
                        fontWeight: draft.document.type === item.value ? '600' : '400',
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>

      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Document Number</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.inputBackground,
            color: theme.colors.text,
            borderColor: getFieldError('number') ? '#EF4444' : theme.colors.border,
          },
        ]}
        value={draft.document.number}
        onChangeText={(text) => updateDocument({ number: text })}
        placeholder="AB1234567"
        placeholderTextColor={theme.colors.textSecondary}
      />
      {getFieldError('number') && (
        <Text style={styles.errorText}>{getFieldError('number')}</Text>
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
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  dropdown: {
    width: '80%',
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  dropdownTitle: {
    fontSize: 16,
    fontWeight: '600',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  dropdownItemText: {
    fontSize: 16,
  },
});
