import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useOnboardingStore, useVerificationStore, useThemeStore } from '../stores';
import { getTheme } from '../theme';
import { RootStackParamList } from '../types';
import { ApiError } from '../../core/error';
import ProfileStep from './onboarding/ProfileStep';
import DocumentStep from './onboarding/DocumentStep';
import AddressStep from './onboarding/AddressStep';
import ConsentsStep from './onboarding/ConsentsStep';
import ReviewStep from './onboarding/ReviewStep';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Onboarding'>;

const STEP_LABELS = ['Profile', 'Document', 'Address', 'Consents', 'Review'];

export default function OnboardingScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { currentStep, nextStep, prevStep, submit, setStep, status, error, validateCurrentStep, validationErrors } = useOnboardingStore();
  const { fetch: fetchVerification } = useVerificationStore();
  const { mode } = useThemeStore();
  const theme = getTheme(mode);

  const isSubmitting = status === 'submitting';
  const isLastStep = currentStep === 4;
  const isCurrentStepValid = validationErrors.length === 0;

  const handleSubmit = async () => {
    try {
      await submit();
      await fetchVerification();
      Alert.alert('Success', 'Your onboarding has been submitted.', [
        { text: 'OK', onPress: () => navigation.navigate('Home') },
      ]);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'DUPLICATE_DOCUMENT_TYPE') {
        Alert.alert(
          'Duplicate Document',
          'A document with this type has already been submitted. Please select a different document type.',
          [{ text: 'OK', onPress: () => setStep(1) }]
        );
      } else {
        Alert.alert('Error', error || 'Submission failed. Please try again.');
      }
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0: return <ProfileStep />;
      case 1: return <DocumentStep />;
      case 2: return <AddressStep />;
      case 3: return <ConsentsStep />;
      case 4: return <ReviewStep />;
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBackButton}>
          <Text style={[styles.headerBackText, { color: theme.colors.primary }]}>Back</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Onboarding</Text>
        <View style={styles.headerBackButton} />
      </View>

      <View style={styles.container}>
        {/* Progress indicator */}
        <View style={styles.progressContainer}>
          {STEP_LABELS.map((label, index) => (
            <View key={label} style={styles.progressItem}>
              <View
                style={[
                  styles.progressDot,
                  {
                    backgroundColor:
                      index <= currentStep ? theme.colors.primary : theme.colors.border,
                  },
                ]}
              />
              <Text
                style={[
                  styles.progressLabel,
                  {
                    color:
                      index === currentStep
                        ? theme.colors.primary
                        : theme.colors.textSecondary,
                    fontWeight: index === currentStep ? '600' : '400',
                  },
                ]}
              >
                {label}
              </Text>
            </View>
          ))}
        </View>

        {/* Step content */}
        <View style={[styles.content, { backgroundColor: theme.colors.surface }]}>
          {renderStep()}
        </View>

        {/* Navigation buttons */}
        <View style={styles.buttonRow}>
          {currentStep > 0 && (
            <TouchableOpacity
              style={[styles.backButton, { borderColor: theme.colors.border }]}
              onPress={prevStep}
              disabled={isSubmitting}
            >
              <Text style={[styles.backButtonText, { color: theme.colors.text }]}>Back</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.nextButton,
              { backgroundColor: isCurrentStepValid ? theme.colors.primary : theme.colors.border },
              currentStep === 0 && { flex: 1 },
            ]}
            onPress={isLastStep ? handleSubmit : nextStep}
            disabled={isSubmitting || !isCurrentStepValid}
          >
            {isSubmitting ? (
              <ActivityIndicator color={theme.colors.primaryText} />
            ) : (
              <Text style={[
                styles.nextButtonText,
                { color: isCurrentStepValid ? theme.colors.primaryText : theme.colors.textSecondary }
              ]}>
                {isLastStep ? 'Submit' : 'Next'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBackButton: {
    width: 60,
  },
  headerBackText: {
    fontSize: 16,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  container: {
    flex: 1,
    padding: 24,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  progressItem: {
    alignItems: 'center',
    flex: 1,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  progressLabel: {
    fontSize: 11,
  },
  content: {
    flex: 1,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  backButton: {
    flex: 1,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  nextButton: {
    flex: 1,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
