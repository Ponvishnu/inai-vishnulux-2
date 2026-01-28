import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  // User data
  saveUser: async (userData: any) => {
    try {
      await AsyncStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      console.error('Error saving user:', error);
    }
  },
  
  getUser: async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  },
  
  removeUser: async () => {
    try {
      await AsyncStorage.removeItem('user');
    } catch (error) {
      console.error('Error removing user:', error);
    }
  },
  
  // Email for verification flow
  saveEmail: async (email: string) => {
    try {
      await AsyncStorage.setItem('temp_email', email);
    } catch (error) {
      console.error('Error saving email:', error);
    }
  },
  
  getEmail: async () => {
    try {
      return await AsyncStorage.getItem('temp_email');
    } catch (error) {
      console.error('Error getting email:', error);
      return null;
    }
  },
  
  removeEmail: async () => {
    try {
      await AsyncStorage.removeItem('temp_email');
    } catch (error) {
      console.error('Error removing email:', error);
    }
  },
};
