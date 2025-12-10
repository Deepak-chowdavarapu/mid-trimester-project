import React, { useEffect } from 'react';
import { Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { checkAndResetDaily, saveHistoryForDate, getTodayString } from './utils/storage';
import { requestPermissions } from './utils/notifications';

// Import screens
import DashboardScreen from './screens/DashboardScreen';
import WorkoutTrackerScreen from './screens/WorkoutTrackerScreen';
import WaterTrackerScreen from './screens/WaterTrackerScreen';
import MealTrackerScreen from './screens/MealTrackerScreen';
import WeeklyReportScreen from './screens/WeeklyReportScreen';
import ProfileScreen from './screens/ProfileScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  useEffect(() => {
    // Initialize app
    const initialize = async () => {
      // Check and reset daily data if needed
      const wasReset = await checkAndResetDaily();
      
      if (wasReset) {
        // Save yesterday's data to history before reset
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayString = yesterday.toISOString().split('T')[0];
        await saveHistoryForDate(yesterdayString);
      }
      
      // Request notification permissions
      await requestPermissions();
    };

    initialize();

    // Save history at end of day (before midnight reset)
    const interval = setInterval(async () => {
      const now = new Date();
      // Save at 11:59 PM
      if (now.getHours() === 23 && now.getMinutes() === 59) {
        await saveHistoryForDate(getTodayString());
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#4CAF50',
          tabBarInactiveTintColor: '#888',
          tabBarStyle: {
            paddingBottom: 5,
            paddingTop: 5,
            height: 60,
            backgroundColor: '#1a1a1a',
            borderTopColor: '#2a2a2a',
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
          headerStyle: {
            backgroundColor: '#1a1a1a',
          },
          headerTintColor: '#fff',
        }}
      >
        <Tab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{
            tabBarIcon: ({ color, size }) => <TabIcon emoji="" size={size} />,
            headerShown: false,
          }}
        />
        <Tab.Screen
          name="Workout"
          component={WorkoutTrackerScreen}
          options={{
            tabBarIcon: ({ color, size }) => <TabIcon emoji="" size={size} />,
          }}
        />
        <Tab.Screen
          name="Water"
          component={WaterTrackerScreen}
          options={{
            tabBarIcon: ({ color, size }) => <TabIcon emoji="" size={size} />,
          }}
        />
        <Tab.Screen
          name="Meals"
          component={MealTrackerScreen}
          options={{
            tabBarIcon: ({ color, size }) => <TabIcon emoji="" size={size} />,
          }}
        />
        <Tab.Screen
          name="Report"
          component={WeeklyReportScreen}
          options={{
            tabBarIcon: ({ color, size }) => <TabIcon emoji="" size={size} />,
            headerShown: false,
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            tabBarIcon: ({ color, size }) => <TabIcon emoji="" size={size} />,
            headerShown: false,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

// Simple emoji tab icon component
const TabIcon = ({ emoji, size }) => {
  return <Text style={{ fontSize: size }}>{emoji}</Text>;
};
