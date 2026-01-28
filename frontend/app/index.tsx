import { useEffect } from 'react';
import { router } from 'expo-router';
import { storage } from '../utils/storage';

export default function Index() {
  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const user = await storage.getUser();
    if (user && user.user_id) {
      router.replace('/home');
    } else {
      router.replace('/email-verification');
    }
  };

  return null;
}
