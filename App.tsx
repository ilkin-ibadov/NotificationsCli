import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import messaging, { AuthorizationStatus } from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';

// npm install @react-native-firebase/app @react-native-firebase/messaging
// npm install @notifee/react-native

export default function App() {
  const [fcmToken, setFcmToken] = useState<string | null>(null);

  useEffect(() => {
    // 1️⃣ Request permissions
    async function requestPermission() {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === AuthorizationStatus.AUTHORIZED ||
        authStatus === AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log('Notification permission granted:', authStatus);

        // 2️⃣ Get FCM token
        const token = await messaging().getToken();
        setFcmToken(token);
        console.log('FCM Token:', token);
      } else {
        console.log('Notification permission denied');
      }
    }

    requestPermission();

    // 3️⃣ Foreground message handler
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('📩 Foreground message received:', remoteMessage);

      // Show local notification
      await notifee.displayNotification({
        title: remoteMessage.notification?.title || 'Foreground Notification',
        body: remoteMessage.notification?.body || 'You have a new message!',
        android: {
          channelId: 'default',
          importance: AndroidImportance.HIGH,
        },
      });
    });

    return unsubscribe;
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontWeight: 'bold' }}>FCM Token:</Text>
      <Text selectable>{fcmToken}</Text>
    </View>
  );
}