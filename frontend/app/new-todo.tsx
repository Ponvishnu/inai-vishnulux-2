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
  Switch,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS } from '../constants/Colors';
import { GlassContainer } from '../components/GlassContainer';
import { GradientButton } from '../components/GradientButton';
import { todoAPI } from '../utils/api';
import { storage } from '../utils/storage';

export default function NewTodo() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [remindEarly, setRemindEarly] = useState(true);
  const [shareWithPartner, setShareWithPartner] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleCreateTodo = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    setLoading(true);
    try {
      const user = await storage.getUser();
      if (!user || !user.user_id) {
        Alert.alert('Error', 'User not found');
        return;
      }

      const todoData = {
        user_id: user.user_id,
        title,
        description,
        date: date.toISOString().split('T')[0],
        time: time.toTimeString().slice(0, 5),
        remind_before_days: remindEarly ? 1 : 0,
        emoji: '🌸',
      };

      const response = await todoAPI.create(todoData);
      if (response.data.success) {
        Alert.alert('Success', 'Todo created successfully!');
        router.back();
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to create todo');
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
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.backButton}>←</Text>
            </TouchableOpacity>
            <Text style={styles.title}>New Todo</Text>
            <View style={{ width: 40 }} />
          </View>

          <GlassContainer style={styles.formContainer}>
            <Text style={styles.label}>Title</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter title"
              placeholderTextColor={COLORS.textSecondary}
              value={title}
              onChangeText={setTitle}
            />

            <Text style={[styles.label, { marginTop: 16 }]}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Add description (optional)"
              placeholderTextColor={COLORS.textSecondary}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
            />

            <Text style={[styles.label, { marginTop: 16 }]}>Date</Text>
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateText}>
                {date.toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display="spinner"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) {
                    setDate(selectedDate);
                  }
                }}
                minimumDate={new Date()}
              />
            )}

            <Text style={[styles.label, { marginTop: 16 }]}>Time</Text>
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowTimePicker(true)}
            >
              <Text style={styles.dateText}>
                {time.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </TouchableOpacity>

            {showTimePicker && (
              <DateTimePicker
                value={time}
                mode="time"
                display="spinner"
                onChange={(event, selectedTime) => {
                  setShowTimePicker(false);
                  if (selectedTime) {
                    setTime(selectedTime);
                  }
                }}
              />
            )}

            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Remind early (1 day before)</Text>
              <Switch
                value={remindEarly}
                onValueChange={setRemindEarly}
                trackColor={{ false: COLORS.textSecondary, true: COLORS.goldSecondary }}
                thumbColor={remindEarly ? COLORS.goldPrimary : COLORS.white}
              />
            </View>

            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Share with your partner</Text>
              <Switch
                value={shareWithPartner}
                onValueChange={setShareWithPartner}
                trackColor={{ false: COLORS.textSecondary, true: COLORS.goldSecondary }}
                thumbColor={shareWithPartner ? COLORS.goldPrimary : COLORS.white}
              />
            </View>
          </GlassContainer>

          <GradientButton
            title="Create Todo"
            onPress={handleCreateTodo}
            loading={loading}
            style={styles.button}
          />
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
    padding: 24,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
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
  formContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: COLORS.white,
    marginBottom: 8,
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
    justifyContent: 'center',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  dateText: {
    color: COLORS.white,
    fontSize: 16,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 8,
  },
  switchLabel: {
    fontSize: 16,
    color: COLORS.white,
    flex: 1,
  },
  button: {
    marginTop: 16,
  },
});
