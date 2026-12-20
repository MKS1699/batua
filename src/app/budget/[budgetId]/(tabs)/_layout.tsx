import { colors } from '@/theme';
import { Tabs } from 'expo-router';
import { HouseIcon } from 'phosphor-react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.accentTeal,
        tabBarStyle: {
          paddingTop: 10,
          backgroundColor: '#fff',
          borderTopWidth: 2,
          borderTopColor: colors.borderStrong,
        },
        // tabBarButton: ({ ref, ...props }) => (
        //   <Pressable
        //     {...props}
        //     android_ripple={{
        //       color: 'transparent',
        //     }}
        //   />
        // ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Overview',
          tabBarIcon: ({ color, focused }) => (
            <HouseIcon size={36} color={String(color)} weight={focused ? 'fill' : 'light'} />
          ),
        }}
      />
    </Tabs>
  );
}
