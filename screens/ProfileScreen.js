import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  getGoals,
  setGoals,
} from '../utils/storage';
import {
  requestPermissions,
  scheduleWaterReminder,
  scheduleWorkoutReminder,
  cancelAllNotifications,
} from '../utils/notifications';

export default function ProfileScreen() {
  const [goals, setGoalsState] = useState({
    waterGoal: 8,
    calorieGoal: 2000,
    workoutGoal: 30,
  });
  const [waterGoal, setWaterGoal] = useState('8');
  const [calorieGoal, setCalorieGoal] = useState('2000');
  const [workoutGoal, setWorkoutGoal] = useState('30');
  const [waterReminders, setWaterReminders] = useState(true);
  const [workoutReminders, setWorkoutReminders] = useState(true);
  const [workoutHour, setWorkoutHour] = useState('18');
  const [workoutMinute, setWorkoutMinute] = useState('0');

  const loadData = async () => {
    const goalsData = await getGoals();
    setGoalsState(goalsData);
    setWaterGoal(goalsData.waterGoal.toString());
    setCalorieGoal(goalsData.calorieGoal.toString());
    setWorkoutGoal(goalsData.workoutGoal.toString());
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleSaveGoals = async () => {
    const water = parseInt(waterGoal) || 8;
    const calorie = parseInt(calorieGoal) || 2000;
    const workout = parseInt(workoutGoal) || 30;

    if (water < 1 || water > 20) {
      Alert.alert('Invalid Input', 'Water goal must be between 1 and 20 glasses');
      return;
    }

    if (calorie < 500 || calorie > 5000) {
      Alert.alert('Invalid Input', 'Calorie goal must be between 500 and 5000');
      return;
    }

    if (workout < 5 || workout > 300) {
      Alert.alert('Invalid Input', 'Workout goal must be between 5 and 300 minutes');
      return;
    }

    try {
      await setGoals({
        waterGoal: water,
        calorieGoal: calorie,
        workoutGoal: workout,
      });
      Alert.alert('Success', 'Goals updated successfully!');
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to save goals');
    }
  };

  const handleWaterRemindersToggle = async (value) => {
    setWaterReminders(value);
    
    if (value) {
      const hasPermission = await requestPermissions();
      if (hasPermission) {
        await scheduleWaterReminder();
        Alert.alert('Success', 'Water reminders enabled!');
      } else {
        setWaterReminders(false);
        Alert.alert('Permission Required', 'Please enable notifications in settings');
      }
    } else {
      await cancelAllNotifications();
      Alert.alert('Disabled', 'Water reminders disabled');
    }
  };

  const handleWorkoutRemindersToggle = async (value) => {
    setWorkoutReminders(value);
    
    if (value) {
      const hasPermission = await requestPermissions();
      if (hasPermission) {
        const hour = parseInt(workoutHour) || 18;
        const minute = parseInt(workoutMinute) || 0;
        await scheduleWorkoutReminder(hour, minute);
        Alert.alert('Success', 'Workout reminders enabled!');
      } else {
        setWorkoutReminders(false);
        Alert.alert('Permission Required', 'Please enable notifications in settings');
      }
    } else {
      await cancelAllNotifications();
      Alert.alert('Disabled', 'Workout reminders disabled');
    }
  };

  const handleSetWorkoutTime = async () => {
    const hour = parseInt(workoutHour);
    const minute = parseInt(workoutMinute);

    if (isNaN(hour) || hour < 0 || hour > 23) {
      Alert.alert('Invalid Input', 'Hour must be between 0 and 23');
      return;
    }

    if (isNaN(minute) || minute < 0 || minute > 59) {
      Alert.alert('Invalid Input', 'Minute must be between 0 and 59');
      return;
    }

    const hasPermission = await requestPermissions();
    if (hasPermission) {
      await scheduleWorkoutReminder(hour, minute);
      Alert.alert('Success', 'Workout reminder time updated!');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Profile & Settings</Text>

      {/* Daily Goals Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Daily Goals</Text>
        
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Water Goal (glasses)</Text>
          <TextInput
            style={styles.input}
            placeholder="8"
            keyboardType="numeric"
            value={waterGoal}
            onChangeText={setWaterGoal}
          />
          <Text style={styles.hint}>Recommended: 8 glasses (2 liters)</Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Calorie Goal (kcal)</Text>
          <TextInput
            style={styles.input}
            placeholder="2000"
            keyboardType="numeric"
            value={calorieGoal}
            onChangeText={setCalorieGoal}
          />
          <Text style={styles.hint}>Average: 2000-2500 kcal/day</Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Workout Goal (minutes)</Text>
          <TextInput
            style={styles.input}
            placeholder="30"
            keyboardType="numeric"
            value={workoutGoal}
            onChangeText={setWorkoutGoal}
          />
          <Text style={styles.hint}>Recommended: 30-60 minutes/day</Text>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSaveGoals}>
          <Text style={styles.saveButtonText}>Save Goals</Text>
        </TouchableOpacity>
      </View>

      {/* Notifications Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔔 Notifications</Text>

        <View style={styles.switchRow}>
          <View style={styles.switchLabel}>
            <Text style={styles.label}>Water Reminders</Text>
            <Text style={styles.hint}>Every 2 hours (8 AM - 8 PM)</Text>
          </View>
          <Switch
            value={waterReminders}
            onValueChange={handleWaterRemindersToggle}
            trackColor={{ false: '#ddd', true: '#4FC3F7' }}
            thumbColor={waterReminders ? '#fff' : '#f4f3f4'}
          />
        </View>

        <View style={styles.switchRow}>
          <View style={styles.switchLabel}>
            <Text style={styles.label}>Workout Reminders</Text>
            <Text style={styles.hint}>Daily reminder at set time</Text>
          </View>
          <Switch
            value={workoutReminders}
            onValueChange={handleWorkoutRemindersToggle}
            trackColor={{ false: '#ddd', true: '#66BB6A' }}
            thumbColor={workoutReminders ? '#fff' : '#f4f3f4'}
          />
        </View>

        {workoutReminders && (
          <View style={styles.timeInputContainer}>
            <Text style={styles.label}>Workout Reminder Time</Text>
            <View style={styles.timeInputRow}>
              <TextInput
                style={[styles.input, styles.timeInput]}
                placeholder="18"
                keyboardType="numeric"
                value={workoutHour}
                onChangeText={setWorkoutHour}
                maxLength={2}
              />
              <Text style={styles.timeColon}>:</Text>
              <TextInput
                style={[styles.input, styles.timeInput]}
                placeholder="00"
                keyboardType="numeric"
                value={workoutMinute}
                onChangeText={setWorkoutMinute}
                maxLength={2}
              />
              <TouchableOpacity
                style={styles.setTimeButton}
                onPress={handleSetWorkoutTime}
              >
                <Text style={styles.setTimeButtonText}>Set</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.hint}>24-hour format (e.g., 18:00 for 6 PM)</Text>
          </View>
        )}
      </View>

      {/* Current Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📈 Current Goals</Text>
        <View style={styles.statsCard}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>💧 Water:</Text>
            <Text style={styles.statValue}>{goals.waterGoal} glasses/day</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>🍽️ Calories:</Text>
            <Text style={styles.statValue}>{goals.calorieGoal} kcal/day</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>💪 Workout:</Text>
            <Text style={styles.statValue}>{goals.workoutGoal} min/day</Text>
          </View>
        </View>
      </View>

      {/* App Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ℹ️ About</Text>
        <Text style={styles.aboutText}>FitTrack Pro v1.0</Text>
        <Text style={styles.aboutText}>Track your fitness journey</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#fff',
  },
  section: {
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    backgroundColor: '#2a2a2a',
    color: '#fff',
  },
  hint: {
    fontSize: 12,
    color: '#aaa',
    marginTop: 4,
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  switchLabel: {
    flex: 1,
  },
  timeInputContainer: {
    marginTop: 8,
  },
  timeInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeInput: {
    width: 60,
    textAlign: 'center',
  },
  timeColon: {
    fontSize: 24,
    fontWeight: 'bold',
    marginHorizontal: 8,
    color: '#fff',
  },
  setTimeButton: {
    marginLeft: 12,
    backgroundColor: '#4FC3F7',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#4FC3F7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  setTimeButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  statsCard: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  statLabel: {
    fontSize: 16,
    color: '#aaa',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
  },
  aboutText: {
    fontSize: 14,
    color: '#aaa',
    marginBottom: 4,
  },
});
