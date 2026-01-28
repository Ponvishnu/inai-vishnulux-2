import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import CountryPicker, { Country, CountryCode } from 'react-native-country-picker-modal';
import { COLORS } from '../constants/Colors';
import { GlassContainer } from '../components/GlassContainer';
import { GradientButton } from '../components/GradientButton';
import { authAPI } from '../utils/api';
import { storage } from '../utils/storage';

export default function MobileVerification() {
  const [countryCode, setCountryCode] = useState<CountryCode>('US');
  const [callingCode, setCallingCode] = useState('+1');
  const [mobile, setMobile] = useState('');
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSelectCountry = (country: Country) => {
    setCountryCode(country.cca2);
    setCallingCode(`+${country.callingCode[0]}`);
  };

  const handleVerifyMobile = async () => {
    if (!mobile.trim()) {
      Alert.alert('Error', 'Please enter your mobile number');
      return;
    }

    if (mobile.length < 7) {
      Alert.alert('Error', 'Please enter a valid mobile number');
      return;
    }

    setLoading(true);
    try {
      const email = await storage.getEmail();
      if (!email) {
        Alert.alert('Error', 'Email not found. Please start again.');
        router.replace('/email-verification');
        return;
      }

      const response = await authAPI.verifyMobile(email, mobile, callingCode);
      if (response.data.success) {
        Alert.alert('Success', 'Mobile number verified');
        router.push('/create-profile');
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to verify mobile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[COLORS.background.start, COLORS.background.end]}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.content}>
            <Text style={styles.title}>Mobile Number</Text>
            <Text style={styles.subtitle}>
              Enter your mobile number to continue
            </Text>

            <GlassContainer style={styles.formContainer}>
              <Text style={styles.label}>Country Code</Text>
              <TouchableOpacity
                style={styles.countrySelector}
                onPress={() => setShowCountryPicker(true)}
              >
                <CountryPicker
                  countryCode={countryCode}
                  withFilter
                  withFlag
                  withCallingCode
                  withEmoji
                  onSelect={onSelectCountry}
                  visible={showCountryPicker}
                  onClose={() => setShowCountryPicker(false)}
                />
                <Text style={styles.countryText}>{callingCode}</Text>
              </TouchableOpacity>

              <Text style={[styles.label, { marginTop: 16 }]}>Mobile Number</Text>
              <TextInput
                style={styles.input}
                placeholder="1234567890"
                placeholderTextColor={COLORS.textSecondary}
                value={mobile}
                onChangeText={setMobile}
                keyboardType="phone-pad"
                maxLength={15}
              />
            </GlassContainer>

            <GradientButton
              title="Continue"
              onPress={handleVerifyMobile}
              loading={loading}
              style={styles.button}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 48,
  },
  formContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: COLORS.white,
    marginBottom: 8,
    fontWeight: '600',
  },
  countrySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    gap: 12,
  },
  countryText: {
    fontSize: 16,
    color: COLORS.white,
    fontWeight: '600',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    padding: 16,
    fontSize: 16,
    color: COLORS.white,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  button: {
    marginTop: 16,
  },
});
