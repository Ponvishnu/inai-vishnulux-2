import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';
import { COLORS } from '../constants/Colors';
import { GlassContainer } from '../components/GlassContainer';
import { GradientButton } from '../components/GradientButton';
import { partnerAPI } from '../utils/api';
import { storage } from '../utils/storage';

export default function PartnerConnect() {
  const [activeTab, setActiveTab] = useState<'share' | 'enter'>('share');
  const [partnerCode, setPartnerCode] = useState('');
  const [myCode, setMyCode] = useState('');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    loadMyCode();
  }, []);

  const loadMyCode = async () => {
    const user = await storage.getUser();
    if (user && user.partner_code) {
      setMyCode(user.partner_code);
    }
  };

  const handleConnectPartner = async () => {
    if (!partnerCode.trim()) {
      Alert.alert('Error', 'Please enter partner code');
      return;
    }

    setLoading(true);
    try {
      const user = await storage.getUser();
      if (!user || !user.user_id) {
        Alert.alert('Error', 'User not found');
        return;
      }

      const response = await partnerAPI.connect(user.user_id, partnerCode.toUpperCase());
      if (response.data.success) {
        Alert.alert('Success', 'Partner connected successfully!');
        router.replace('/home');
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to connect partner');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[COLORS.background.start, COLORS.background.end]}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>Connect with Partner</Text>
          <Text style={styles.subtitle}>
            Share your code or enter your partner's code
          </Text>

          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'share' && styles.activeTab]}
              onPress={() => setActiveTab('share')}
            >
              <Text style={[styles.tabText, activeTab === 'share' && styles.activeTabText]}>
                Share Code
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'enter' && styles.activeTab]}
              onPress={() => setActiveTab('enter')}
            >
              <Text style={[styles.tabText, activeTab === 'enter' && styles.activeTabText]}>
                Enter Code
              </Text>
            </TouchableOpacity>
          </View>

          {activeTab === 'share' ? (
            <GlassContainer style={styles.shareContainer}>
              <Text style={styles.codeLabel}>Your Partner Code</Text>
              <View style={styles.qrContainer}>
                {myCode && (
                  <QRCode
                    value={myCode}
                    size={200}
                    color={COLORS.purpleDark}
                    backgroundColor={COLORS.white}
                  />
                )}
              </View>
              <View style={styles.codeBox}>
                <Text style={styles.codeText}>{myCode}</Text>
              </View>
              <Text style={styles.shareText}>
                Share this code with your partner or ask them to scan the QR code
              </Text>
            </GlassContainer>
          ) : (
            <GlassContainer style={styles.enterContainer}>
              <Text style={styles.label}>Enter Partner's Code</Text>
              <TextInput
                style={styles.input}
                placeholder="ABCD1234"
                placeholderTextColor={COLORS.textSecondary}
                value={partnerCode}
                onChangeText={(text) => setPartnerCode(text.toUpperCase())}
                autoCapitalize="characters"
                maxLength={8}
              />
              <GradientButton
                title="Connect Partner"
                onPress={handleConnectPartner}
                loading={loading}
                style={styles.button}
              />
            </GlassContainer>
          )}

          <TouchableOpacity onPress={() => router.replace('/home')}>
            <Text style={styles.skipText}>Skip for now</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 40,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.glass,
    borderRadius: 25,
    padding: 4,
    marginBottom: 24,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: COLORS.glassGold,
  },
  tabText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  activeTabText: {
    color: COLORS.goldPrimary,
  },
  shareContainer: {
    alignItems: 'center',
  },
  codeLabel: {
    fontSize: 18,
    color: COLORS.white,
    fontWeight: '600',
    marginBottom: 24,
  },
  qrContainer: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 20,
    marginBottom: 24,
  },
  codeBox: {
    backgroundColor: COLORS.glassGold,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: COLORS.goldPrimary,
    marginBottom: 16,
  },
  codeText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.goldPrimary,
    letterSpacing: 4,
  },
  shareText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  enterContainer: {
    paddingVertical: 32,
  },
  label: {
    fontSize: 16,
    color: COLORS.white,
    marginBottom: 12,
    fontWeight: '600',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    padding: 16,
    fontSize: 20,
    color: COLORS.white,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    textAlign: 'center',
    fontWeight: 'bold',
    letterSpacing: 4,
    marginBottom: 24,
  },
  button: {
    marginTop: 8,
  },
  skipText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 24,
    textDecorationLine: 'underline',
  },
});
