import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getWater, addWater, setWater, getGoals } from '../utils/storage';

const WATER_AMOUNTS = [250, 500, 750, 1000]; // ml

export default function WaterTrackerScreen() {
  const [water, setWaterState] = useState(0);
  const [goals, setGoalsState] = useState({ waterGoal: 8 });
  const [glasses, setGlasses] = useState(0);

  const loadData = async () => {
    const [waterData, goalsData] = await Promise.all([
      getWater(),
      getGoals(),
    ]);
    setWaterState(waterData);
    setGlasses(waterData);
    setGoalsState(goalsData);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleAddGlass = async () => {
    try {
      const newAmount = await addWater(1);
      setWaterState(newAmount);
      setGlasses(newAmount);
    } catch (error) {
      Alert.alert('Error', 'Failed to add water');
    }
  };

  const handleRemoveGlass = async () => {
    if (water > 0) {
      try {
        const newAmount = await setWater(water - 1);
        setWaterState(newAmount);
        setGlasses(newAmount);
      } catch (error) {
        Alert.alert('Error', 'Failed to remove water');
      }
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Water Intake',
      'Are you sure you want to reset your water intake?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await setWater(0);
            setWaterState(0);
            setGlasses(0);
          },
        },
      ]
    );
  };

  const percentage = Math.min((glasses / goals.waterGoal) * 100, 100);
  const remaining = Math.max(goals.waterGoal - glasses, 0);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Water Tracker</Text>
        <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
          <Text style={styles.resetButtonText}>Reset</Text>
        </TouchableOpacity>
      </View>

      {/* Water Visualization */}
      <View style={styles.waterContainer}>
        <View style={styles.glassContainer}>
          {/* Glass outline */}
          <View style={styles.glass}>
            {/* Water fill */}
            <View style={[styles.waterFill, { height: `${percentage}%` }]} />
          </View>
        </View>

        <Text style={styles.percentage}>{Math.round(percentage)}%</Text>
        <Text style={styles.glassCount}>{glasses} / {goals.waterGoal} glasses</Text>
        
        {remaining > 0 ? (
          <Text style={styles.remainingText}>
            {remaining} {remaining === 1 ? 'glass' : 'glasses'} remaining
          </Text>
        ) : (
          <Text style={styles.goalReachedText}>🎉 Goal Reached!</Text>
        )}
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, styles.removeButton]}
          onPress={handleRemoveGlass}
          disabled={glasses === 0}
        >
          <Text style={styles.controlButtonText}>−</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, styles.addButton]}
          onPress={handleAddGlass}
        >
          <Text style={styles.controlButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.controlLabel}>Add or remove a glass (250ml)</Text>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{glasses * 250}ml</Text>
          <Text style={styles.statLabel}>Total Volume</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{(glasses * 250 / 1000).toFixed(1)}L</Text>
          <Text style={styles.statLabel}>Liters</Text>
        </View>
      </View>

      {/* Hydration Tips */}
      <View style={styles.tipsContainer}>
        <Text style={styles.tipsTitle}>💡 Hydration Tips</Text>
        <Text style={styles.tipText}>• Drink water when you wake up</Text>
        <Text style={styles.tipText}>• Keep water nearby throughout the day</Text>
        <Text style={styles.tipText}>• Drink before, during, and after exercise</Text>
        <Text style={styles.tipText}>• Set reminders to drink water regularly</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  resetButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    backgroundColor: '#2a2a2a',
    borderWidth: 1,
    borderColor: '#333',
  },
  resetButtonText: {
    color: '#aaa',
    fontWeight: '700',
  },
  waterContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#1a1a1a',
    marginTop: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  glassContainer: {
    width: 150,
    height: 250,
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 20,
  },
  glass: {
    width: 120,
    height: 220,
    borderWidth: 4,
    borderColor: '#4FC3F7',
    borderRadius: 8,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    backgroundColor: '#2a2a2a',
  },
  waterFill: {
    width: '100%',
    backgroundColor: '#4FC3F7',
    opacity: 0.8,
  },
  percentage: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#4FC3F7',
    marginBottom: 8,
  },
  glassCount: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  remainingText: {
    fontSize: 16,
    color: '#aaa',
  },
  goalReachedText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4CAF50',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 16,
    gap: 20,
  },
  controlButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  addButton: {
    backgroundColor: '#4FC3F7',
  },
  removeButton: {
    backgroundColor: '#FF7043',
  },
  controlButtonText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
  },
  controlLabel: {
    textAlign: 'center',
    fontSize: 14,
    color: '#aaa',
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4FC3F7',
  },
  statLabel: {
    fontSize: 12,
    color: '#aaa',
    marginTop: 4,
  },
  tipsContainer: {
    margin: 16,
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  tipText: {
    fontSize: 14,
    color: '#aaa',
    marginBottom: 8,
    lineHeight: 20,
  },
});
