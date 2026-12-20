import { colors } from '@/theme';
import { Tabs, useRouter } from 'expo-router';
import {
  ArrowFatLineLeftIcon,
  SlidersHorizontalIcon,
  SquaresFourIcon,
  StackIcon,
} from 'phosphor-react-native';
import { Pressable } from 'react-native';

export default function TabLayout() {
  const router = useRouter();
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
        tabBarButton: ({ ref, ...props }) => (
          <Pressable
            {...props}
            android_ripple={{
              color: 'transparent',
            }}
          />
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Back',
          tabBarIcon: ({ color, focused }) => (
            <ArrowFatLineLeftIcon
              size={36}
              color={String(color)}
              weight={focused ? 'fill' : 'light'}
            />
          ),
        }}
        listeners={{
          tabPress: (event) => {
            event?.preventDefault();
            router.dismissTo('/(tabs)/budget');
          },
        }}
      />
      <Tabs.Screen
        name="budgetOverview"
        options={{
          title: 'Budget Overview',
          tabBarIcon: ({ color, focused }) => (
            <SquaresFourIcon size={36} color={String(color)} weight={focused ? 'fill' : 'light'} />
          ),
        }}
      />
      <Tabs.Screen
        name="budgetTransactions"
        options={{
          title: 'Budget Transactions',
          tabBarIcon: ({ color, focused }) => (
            <StackIcon size={36} color={String(color)} weight={focused ? 'fill' : 'light'} />
          ),
        }}
      />
      <Tabs.Screen
        name="budgetSettings"
        options={{
          title: 'Budget Settings',
          tabBarIcon: ({ color, focused }) => (
            <SlidersHorizontalIcon
              size={36}
              color={String(color)}
              weight={focused ? 'fill' : 'light'}
            />
          ),
        }}
      />
    </Tabs>
  );
}
