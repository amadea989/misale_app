import { Tabs } from 'expo-router/js-tabs';
import { useWindowDimensions } from 'react-native';
import { Ionicons, type IconName } from '@/components/ui';
import { useAppTheme } from '@/state/theme';

const TABS: Array<{ name: string; title: string; icon: IconName; iconActive: IconName }> = [
  { name: 'index', title: 'Leo', icon: 'sunny-outline', iconActive: 'sunny' },
  { name: 'sala', title: 'Sala', icon: 'heart-outline', iconActive: 'heart' },
  { name: 'kalenda', title: 'Kalenda', icon: 'calendar-outline', iconActive: 'calendar' },
  { name: 'biblia', title: 'Biblia', icon: 'book-outline', iconActive: 'book' },
  { name: 'mipangilio', title: 'Mipangilio', icon: 'settings-outline', iconActive: 'settings' },
];

export default function TabLayout() {
  const t = useAppTheme();
  const wide = useWindowDimensions().width >= 900;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: wide ? 'left' : 'bottom',
        tabBarVariant: wide ? 'material' : 'uikit',
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: { backgroundColor: t.card, borderColor: t.border, ...(wide ? { width: 220 } : {}) },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: t.bg },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ focused, color, size }) => <Ionicons name={focused ? tab.iconActive : tab.icon} color={color as string} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
