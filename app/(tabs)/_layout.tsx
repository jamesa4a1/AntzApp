import React from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Redirect, Tabs } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { registerPushDevice } from '@/lib/push';
import { useAuth } from '@/providers/AuthProvider';

// You can explore the built-in icon families and icons on the web at https://icons.expo.fyi/
function TabBarIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
}) {
  return <FontAwesome size={28} style={{ marginBottom: -3 }} {...props} />;
}

export default function TabLayout() {
  const { loading, session, user, familyCode } = useAuth();

  useEffect(() => {
    if (!user?.id || !familyCode) return;

    registerPushDevice({
      userId: user.id,
      familyCode,
    }).catch(() => undefined);
  }, [user?.id, familyCode]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F4FBFF]">
        <ActivityIndicator size="large" color="#1EAFA1" />
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/auth" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#0F8F83',
        tabBarInactiveTintColor: '#6F8096',
        tabBarStyle: {
          position: 'absolute',
          marginHorizontal: 18,
          marginBottom: 14,
          borderRadius: 24,
          borderTopWidth: 1,
          borderColor: '#D8E7F5',
          height: 66,
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          elevation: 0,
        },
        tabBarLabelStyle: {
          fontFamily: 'ManropeMedium',
          fontSize: 11,
          marginBottom: 4,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabBarIcon name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="inventory"
        options={{
          title: 'Inventory',
          tabBarIcon: ({ color }) => <TabBarIcon name="archive" color={color} />,
        }}
      />
      <Tabs.Screen
        name="vault"
        options={{
          title: 'Vault',
          tabBarIcon: ({ color }) => <TabBarIcon name="lock" color={color} />,
        }}
      />
      <Tabs.Screen
        name="safety"
        options={{
          title: 'Safety',
          tabBarIcon: ({ color }) => <TabBarIcon name="shield" color={color} />,
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alerts',
          tabBarIcon: ({ color }) => <TabBarIcon name="bell" color={color} />,
        }}
      />
    </Tabs>
  );
}
