import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { COLORS } from '../constants/Colors';
import { GlassContainer } from '../components/GlassContainer';
import { eventAPI } from '../utils/api';
import { storage } from '../utils/storage';

export default function Settings() {
  const [selectedCountdownType, setSelectedCountdownType] = useState<string>('birthday');

  const countdownOptions = [
    { value: 'birthday', label: 'Birthday', emoji: '🎂' },
    { value: 'anniversary', label: 'Anniversary', emoji: '💍' },
    { value: 'lovers_day', label: 'Lovers Day', emoji: '❤️' },
    { value: 'custom', label: 'Custom Date', emoji: '📅' },
  ];

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await storage.removeUser();
            router.replace('/email-verification');
          },
        },
      ]
    );
  };

  const handleUpdateCountdown = async (type: string) => {
    setSelectedCountdownType(type);
    
    try {
      const user = await storage.getUser();
      if (!user || !user.user_id) {
        Alert.alert('Error', 'User not found');
        return;
      }

      await eventAPI.updateCountdown({
        user_id: user.user_id,
        countdown_type: type,
      });
      
      Alert.alert('Success', 'Countdown type updated');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to update countdown');
    }
  };

  return (
    <LinearGradient
      colors={[COLORS.background.start, COLORS.background.end]}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Settings</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Countdown Type */}
        <Text style={styles.sectionTitle}>Countdown Type</Text>
        <GlassContainer style={styles.optionsContainer}>
          {countdownOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.option,
                selectedCountdownType === option.value && styles.selectedOption,
              ]}
              onPress={() => handleUpdateCountdown(option.value)}
            >
              <Text style={styles.optionEmoji}>{option.emoji}</Text>
              <Text style={styles.optionLabel}>{option.label}</Text>
              {selectedCountdownType === option.value && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </GlassContainer>

        {/* Todos & Reminders */}
        <Text style={styles.sectionTitle}>Todos & Reminders</Text>
        <GlassContainer>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/new-todo')}
          >
            <Text style={styles.menuItemText}>Create New Todo</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
        </GlassContainer>

        {/* Partner */}
        <Text style={styles.sectionTitle}>Partner</Text>
        <GlassContainer>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/partner-connect')}
          >
            <Text style={styles.menuItemText}>Connect Partner</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
        </GlassContainer>

        {/* Account */}
        <Text style={styles.sectionTitle}>Account</Text>
        <GlassContainer>
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <Text style={[styles.menuItemText, styles.dangerText]}>Logout</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
        </GlassContainer>

        <Text style={styles.versionText}>Version 1.0.0</Text>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  backButton: {
    fontSize: 32,
    color: COLORS.white,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 12,
    marginTop: 24,
  },
  optionsContainer: {
    gap: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOption: {
    backgroundColor: COLORS.glassGold,
    borderColor: COLORS.goldPrimary,
  },
  optionEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  optionLabel: {
    fontSize: 16,
    color: COLORS.white,
    fontWeight: '500',
    flex: 1,
  },
  checkmark: {
    fontSize: 20,
    color: COLORS.goldPrimary,
    fontWeight: 'bold',
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  menuItemText: {
    fontSize: 16,
    color: COLORS.white,
    fontWeight: '500',
  },
  menuItemArrow: {
    fontSize: 24,
    color: COLORS.textSecondary,
  },
  dangerText: {
    color: COLORS.error,
  },
  versionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 48,
  },
});
