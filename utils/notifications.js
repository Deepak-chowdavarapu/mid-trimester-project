import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Request permissions
export const requestPermissions = async () => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      return false;
    }
    
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }
    
    return true;
  } catch (error) {
    console.error('Error requesting permissions:', error);
    return false;
  }
};

// Schedule water reminder
export const scheduleWaterReminder = async () => {
  try {
    // Cancel existing water reminders
    const existingNotifications = await Notifications.getAllScheduledNotificationsAsync();
    for (const notification of existingNotifications) {
      if (notification.content.data?.type === 'water') {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    }
    
    // Schedule new water reminder every 2 hours from 8 AM to 8 PM
    const triggers = [];
    for (let hour = 8; hour <= 20; hour += 2) {
      triggers.push({
        hour,
        minute: 0,
        repeats: true,
      });
    }
    
    for (const trigger of triggers) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '💧 Time to Hydrate!',
          body: 'Don\'t forget to drink water and stay hydrated!',
          data: { type: 'water' },
        },
        trigger,
      });
    }
  } catch (error) {
    console.error('Error scheduling water reminder:', error);
  }
};

// Schedule workout reminder
export const scheduleWorkoutReminder = async (hour = 18, minute = 0) => {
  try {
    // Cancel existing workout reminders
    const existingNotifications = await Notifications.getAllScheduledNotificationsAsync();
    for (const notification of existingNotifications) {
      if (notification.content.data?.type === 'workout') {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    }
    
    // Schedule workout reminder
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '💪 Workout Time!',
        body: 'Time for your daily workout session!',
        data: { type: 'workout' },
      },
      trigger: {
        hour,
        minute,
        repeats: true,
      },
    });
  } catch (error) {
    console.error('Error scheduling workout reminder:', error);
  }
};

// Cancel all notifications
export const cancelAllNotifications = async () => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Error canceling notifications:', error);
  }
};

// Get all scheduled notifications
export const getScheduledNotifications = async () => {
  try {
    return await Notifications.getAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Error getting scheduled notifications:', error);
    return [];
  }
};
