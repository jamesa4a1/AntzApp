import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

import { supabase } from '@/lib/supabase';

export async function registerPushDevice(input: {
  userId: string;
  familyCode: string;
  deviceLabel?: string;
}) {
  if (!Device.isDevice) {
    return null;
  }

  const permission = await Notifications.getPermissionsAsync();
  const finalStatus =
    permission.granted || permission.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
      ? 'granted'
      : (await Notifications.requestPermissionsAsync()).status;

  if (finalStatus !== 'granted') {
    throw new Error('Push permission not granted.');
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ||
    Constants.easConfig?.projectId ||
    process.env.EXPO_PUBLIC_EAS_PROJECT_ID;

  if (!projectId) {
    throw new Error('Missing EAS project ID. Set EXPO_PUBLIC_EAS_PROJECT_ID for push registration.');
  }

  const tokenResponse = await Notifications.getExpoPushTokenAsync({ projectId });
  const pushToken = tokenResponse.data;

  const { error } = await supabase.from('push_devices').upsert(
    {
      user_id: input.userId,
      family_code: input.familyCode,
      expo_push_token: pushToken,
      device_label: input.deviceLabel ?? Device.modelName ?? 'Device',
    },
    { onConflict: 'expo_push_token' },
  );

  if (error) throw error;

  return pushToken;
}

export async function notifyFamily(input: {
  familyCode: string;
  title: string;
  body: string;
  eventType: 'checkin' | 'panic' | 'watch_timeout';
}) {
  const { error, data } = await supabase.functions.invoke('send-family-alert', {
    body: {
      familyCode: input.familyCode,
      title: input.title,
      body: input.body,
      eventType: input.eventType,
    },
  });

  if (error) throw error;
  return data;
}