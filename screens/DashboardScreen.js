import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  getWorkouts,
  getMeals,
  getWater,
  getGoals,
  checkAndResetDaily,
} from '../utils/storage';

export default function DashboardScreen() {
  const [workouts, setWorkouts] = useState([]);
  const [meals, setMeals] = useState([]);
  const [water, setWater] = useState(0);
  const [goals, setGoals] = useState({ waterGoal: 8, calorieGoal: 2000, workoutGoal: 30 });
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    await checkAndResetDaily();
    const [workoutsData, mealsData, waterData, goalsData] = await Promise.all([
      getWorkouts(),
      getMeals(),
      getWater(),
      getGoals(),
    ]);
    setWorkouts(workoutsData);
    setMeals(mealsData);
    setWater(waterData);
    setGoals(goalsData);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // Calculate totals
  const totalWorkoutMinutes = workouts.reduce((sum, w) => sum + w.duration, 0);
  const totalCaloriesBurned = workouts.reduce((sum, w) => sum + w.calories, 0);
  const totalCaloriesConsumed = meals.reduce((sum, m) => sum + m.calories, 0);

  // Calculate percentages
  const waterPercentage = Math.min((water / goals.waterGoal) * 100, 100);
  const caloriePercentage = Math.min((totalCaloriesConsumed / goals.calorieGoal) * 100, 100);
  const workoutPercentage = Math.min((totalWorkoutMinutes / goals.workoutGoal) * 100, 100);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.title}>Dashboard</Text>
      <Text style={styles.subtitle}>Today's Progress</Text>

      {/* Water Progress */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>💧 Water Intake</Text>
          <Text style={styles.percentage}>{Math.round(waterPercentage)}%</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${waterPercentage}%`, backgroundColor: '#4FC3F7' }]} />
        </View>
        <Text style={styles.cardValue}>
          {water} / {goals.waterGoal} glasses
        </Text>
      </View>

      {/* Calorie Progress */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>🍽️ Calories</Text>
          <Text style={styles.percentage}>{Math.round(caloriePercentage)}%</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${caloriePercentage}%`, backgroundColor: '#FF7043' }]} />
        </View>
        <Text style={styles.cardValue}>
          {totalCaloriesConsumed} / {goals.calorieGoal} kcal
        </Text>
        <Text style={styles.subText}>Burned: {totalCaloriesBurned} kcal</Text>
      </View>

      {/* Workout Progress */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>💪 Workout</Text>
          <Text style={styles.percentage}>{Math.round(workoutPercentage)}%</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${workoutPercentage}%`, backgroundColor: '#66BB6A' }]} />
        </View>
        <Text style={styles.cardValue}>
          {totalWorkoutMinutes} / {goals.workoutGoal} minutes
        </Text>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{workouts.length}</Text>
          <Text style={styles.statLabel}>Workouts</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{meals.length}</Text>
          <Text style={styles.statLabel}>Meals</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{totalCaloriesBurned - totalCaloriesConsumed}</Text>
          <Text style={styles.statLabel}>Net kcal</Text>
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Workouts</Text>
        {workouts.length === 0 ? (
          <Text style={styles.emptyText}>No workouts logged today</Text>
        ) : (
          workouts.slice(-3).reverse().map((workout) => (
            <View key={workout.id} style={styles.activityItem}>
              <Text style={styles.activityType}>{workout.type}</Text>
              <Text style={styles.activityDetails}>
                {workout.duration} min • {workout.calories} kcal
              </Text>
            </View>
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Meals</Text>
        {meals.length === 0 ? (
          <Text style={styles.emptyText}>No meals logged today</Text>
        ) : (
          meals.slice(-3).reverse().map((meal) => (
            <View key={meal.id} style={styles.activityItem}>
              <Text style={styles.activityType}>{meal.food}</Text>
              <Text style={styles.activityDetails}>{meal.calories} kcal</Text>
            </View>
          ))
        )}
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
    marginBottom: 4,
    color: '#fff',
  },
  subtitle: {
    fontSize: 18,
    color: '#aaa',
    marginBottom: 20,
  },
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  percentage: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  progressBar: {
    height: 12,
    backgroundColor: '#2a2a2a',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  cardValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  subText: {
    fontSize: 14,
    color: '#aaa',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 4,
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
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 12,
    color: '#aaa',
    marginTop: 4,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  activityItem: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  activityType: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
  },
  activityDetails: {
    fontSize: 14,
    color: '#aaa',
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 20,
  },
});
