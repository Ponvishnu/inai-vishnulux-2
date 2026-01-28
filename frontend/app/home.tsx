import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { COLORS } from '../constants/Colors';
import { GlassContainer } from '../components/GlassContainer';
import { userAPI, todoAPI } from '../utils/api';
import { storage } from '../utils/storage';

interface UserData {
  user_id: string;
  username: string;
  profile_photo_url?: string;
  dob: string;
}

export default function Home() {
  const [user, setUser] = useState<UserData | null>(null);
  const [partner, setPartner] = useState<UserData | null>(null);
  const [countdown, setCountdown] = useState<any>(null);
  const [todos, setTodos] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const userData = await storage.getUser();
      if (userData && userData.user_id) {
        setUser(userData);
        
        // Get user profile and partner info
        const profileResponse = await userAPI.getProfile(userData.user_id);
        if (profileResponse.data.partner) {
          setPartner(profileResponse.data.partner);
        }

        // Get countdown
        const countdownResponse = await userAPI.getCountdown(userData.user_id);
        if (countdownResponse.data.countdown) {
          setCountdown(countdownResponse.data.countdown);
        }

        // Get todos
        const todosResponse = await todoAPI.getAll(userData.user_id);
        setTodos(todosResponse.data.todos || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  return (
    <LinearGradient
      colors={[COLORS.background.start, COLORS.background.end]}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.goldPrimary} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Inai</Text>
          <TouchableOpacity onPress={() => router.push('/settings')}>
            <Text style={styles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>

        {/* Profiles */}
        <GlassContainer style={styles.profilesContainer}>
          <View style={styles.profileRow}>
            <View style={styles.profileItem}>
              {user?.profile_photo_url ? (
                <Image source={{ uri: user.profile_photo_url }} style={styles.profilePhoto} />
              ) : (
                <View style={[styles.profilePhoto, styles.profilePlaceholder]}>
                  <Text style={styles.profileInitial}>{user?.username?.charAt(0) || 'U'}</Text>
                </View>
              )}
              <Text style={styles.profileName}>{user?.username || 'You'}</Text>
            </View>

            <View style={styles.heartContainer}>
              <Text style={styles.heartIcon}>❤️</Text>
            </View>

            <View style={styles.profileItem}>
              {partner?.profile_photo_url ? (
                <Image source={{ uri: partner.profile_photo_url }} style={styles.profilePhoto} />
              ) : (
                <View style={[styles.profilePhoto, styles.profilePlaceholder]}>
                  <Text style={styles.profileInitial}>{partner?.username?.charAt(0) || 'P'}</Text>
                </View>
              )}
              <Text style={styles.profileName}>{partner?.username || 'Partner'}</Text>
            </View>
          </View>
        </GlassContainer>

        {/* Countdown */}
        {countdown && (
          <GlassContainer style={styles.countdownContainer}>
            <Text style={styles.countdownTitle}>{countdown.title}</Text>
            <View style={styles.countdownBox}>
              <Text style={styles.countdownNumber}>{countdown.days_until}</Text>
              <Text style={styles.countdownLabel}>Days</Text>
            </View>
            <Text style={styles.countdownDate}>
              {new Date(countdown.date).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
          </GlassContainer>
        )}

        {/* Todos & Reminders */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Todos & Reminders</Text>
          <TouchableOpacity onPress={() => router.push('/new-todo')}>
            <View style={styles.addButton}>
              <Text style={styles.addButtonText}>+</Text>
            </View>
          </TouchableOpacity>
        </View>

        {todos.length > 0 ? (
          todos.map((todo, index) => (
            <GlassContainer key={index} style={styles.todoItem}>
              <View style={styles.todoHeader}>
                <Text style={styles.todoEmoji}>{todo.emoji}</Text>
                <Text style={styles.todoTitle}>{todo.title}</Text>
              </View>
              {todo.description && (
                <Text style={styles.todoDescription}>{todo.description}</Text>
              )}
              <Text style={styles.todoDate}>
                {new Date(todo.date).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
                {todo.time && ` at ${todo.time}`}
              </Text>
            </GlassContainer>
          ))
        ) : (
          <GlassContainer style={styles.emptyState}>
            <Text style={styles.emptyText}>No todos yet</Text>
            <TouchableOpacity onPress={() => router.push('/new-todo')}>
              <Text style={styles.emptyButton}>Create your first todo</Text>
            </TouchableOpacity>
          </GlassContainer>
        )}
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
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.goldPrimary,
  },
  settingsIcon: {
    fontSize: 28,
  },
  profilesContainer: {
    marginBottom: 24,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileItem: {
    alignItems: 'center',
    flex: 1,
  },
  profilePhoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: COLORS.goldPrimary,
    marginBottom: 8,
  },
  profilePlaceholder: {
    backgroundColor: COLORS.glassGold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.goldPrimary,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  heartContainer: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heartIcon: {
    fontSize: 40,
  },
  countdownContainer: {
    alignItems: 'center',
    marginBottom: 32,
    paddingVertical: 32,
  },
  countdownTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 16,
    textAlign: 'center',
  },
  countdownBox: {
    backgroundColor: COLORS.glassGold,
    borderRadius: 20,
    padding: 24,
    borderWidth: 2,
    borderColor: COLORS.goldPrimary,
    alignItems: 'center',
    marginBottom: 12,
  },
  countdownNumber: {
    fontSize: 64,
    fontWeight: 'bold',
    color: COLORS.goldPrimary,
  },
  countdownLabel: {
    fontSize: 18,
    color: COLORS.goldSecondary,
    fontWeight: '600',
  },
  countdownDate: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.goldPrimary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 28,
    color: COLORS.purpleDark,
    fontWeight: 'bold',
  },
  todoItem: {
    marginBottom: 12,
  },
  todoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  todoEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  todoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
    flex: 1,
  },
  todoDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  todoDate: {
    fontSize: 14,
    color: COLORS.goldSecondary,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  emptyButton: {
    fontSize: 16,
    color: COLORS.goldPrimary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
