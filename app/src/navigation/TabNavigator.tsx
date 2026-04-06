import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LayoutGrid, Dumbbell, PlayCircle, History, Settings } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontFamily } from '../constants/theme';
import { DashboardScreen } from '../screens/DashboardScreen';
import { LibraryScreen } from '../screens/LibraryScreen';
import { WorkoutScreen } from '../screens/WorkoutScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { SettingsScreen } from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

const TAB_ITEMS = [
  { name: 'Dashboard', label: 'DASHBOARD', icon: LayoutGrid, screen: DashboardScreen },
  { name: 'Library', label: 'LIBRARY', icon: Dumbbell, screen: LibraryScreen },
  { name: 'Workout', label: 'WORKOUT', icon: PlayCircle, screen: WorkoutScreen },
  { name: 'History', label: 'HISTORY', icon: History, screen: HistoryScreen },
  { name: 'Settings', label: 'SETTINGS', icon: Settings, screen: SettingsScreen },
];

function CustomTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBar, { paddingBottom: insets.bottom + 4 }]}>
      {TAB_ITEMS.map((item, index) => {
        const focused = state.index === index;
        const IconComp = item.icon;
        const isWorkout = item.name === 'Workout';

        return (
          <TouchableOpacity
            key={item.name}
            style={styles.tabItem}
            onPress={() => navigation.navigate(item.name)}
            activeOpacity={0.7}
          >
            {isWorkout ? (
              <View style={[styles.workoutBtn, focused && styles.workoutBtnActive]}>
                <IconComp
                  size={20}
                  color={focused ? Colors.onPrimary : Colors.onSurfaceVariant}
                  strokeWidth={focused ? 2.5 : 1.5}
                />
              </View>
            ) : (
              <IconComp
                size={19}
                color={focused ? Colors.primary : Colors.onSurfaceVariant}
                strokeWidth={focused ? 2 : 1.5}
              />
            )}
            <Text style={[styles.tabLabel, focused && (isWorkout ? styles.workoutLabelActive : styles.tabLabelActive)]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function TabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      {TAB_ITEMS.map((item) => (
        <Tab.Screen key={item.name} name={item.name} component={item.screen} />
      ))}
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainerLow,
    paddingTop: 8,
    borderTopWidth: 0,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 2,
  },
  tabLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 8,
    letterSpacing: 0.4,
    color: Colors.onSurfaceVariant,
  },
  tabLabelActive: {
    color: Colors.primary,
  },
  workoutLabelActive: {
    color: Colors.primary,
  },
  workoutBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: Colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  workoutBtnActive: {
    backgroundColor: Colors.primary,
  },
});
