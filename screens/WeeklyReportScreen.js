import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { getWeeklyHistory } from '../utils/storage';

const screenWidth = Dimensions.get('window').width;

export default function WeeklyReportScreen() {
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWeeklyData = async () => {
    setLoading(true);
    const data = await getWeeklyHistory();
    setWeeklyData(data);
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadWeeklyData();
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading weekly data...</Text>
      </View>
    );
  }

  // Prepare chart data
  const labels = weeklyData.map(day => {
    const date = new Date(day.date);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  });

  // Water data
  const waterData = weeklyData.map(day => day.water || 0);

  // Calories consumed
  const caloriesConsumed = weeklyData.map(day => 
    day.meals.reduce((sum, meal) => sum + meal.calories, 0)
  );

  // Calories burned
  const caloriesBurned = weeklyData.map(day =>
    day.workouts.reduce((sum, workout) => sum + workout.calories, 0)
  );

  // Workout minutes
  const workoutMinutes = weeklyData.map(day =>
    day.workouts.reduce((sum, workout) => sum + workout.duration, 0)
  );

  // Calculate weekly totals
  const totalWater = waterData.reduce((sum, val) => sum + val, 0);
  const avgWater = (totalWater / 7).toFixed(1);
  const totalCaloriesConsumed = caloriesConsumed.reduce((sum, val) => sum + val, 0);
  const totalCaloriesBurned = caloriesBurned.reduce((sum, val) => sum + val, 0);
  const totalWorkoutMinutes = workoutMinutes.reduce((sum, val) => sum + val, 0);
  const avgWorkout = (totalWorkoutMinutes / 7).toFixed(0);

  const chartConfig = {
    backgroundGradientFrom: '#1e1e1e',
    backgroundGradientTo: '#1e1e1e',
    color: (opacity = 1) => `rgba(79, 195, 247, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: '#2a2a2a',
      strokeWidth: 1,
    },
    propsForLabels: {
      fill: '#aaa',
    },
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Weekly Report</Text>
      <Text style={styles.subtitle}>Last 7 Days</Text>

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{avgWater}</Text>
          <Text style={styles.summaryLabel}>Avg Water (glasses)</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{avgWorkout}</Text>
          <Text style={styles.summaryLabel}>Avg Workout (min)</Text>
        </View>
      </View>

      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{totalCaloriesConsumed}</Text>
          <Text style={styles.summaryLabel}>Total Consumed</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{totalCaloriesBurned}</Text>
          <Text style={styles.summaryLabel}>Total Burned</Text>
        </View>
      </View>

      {/* Water Chart */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>💧 Water Intake</Text>
        <BarChart
          data={{
            labels: labels,
            datasets: [{ data: waterData.length > 0 ? waterData : [0] }],
          }}
          width={screenWidth - 40}
          height={220}
          chartConfig={{
            ...chartConfig,
            color: (opacity = 1) => `rgba(79, 195, 247, ${opacity})`,
          }}
          style={styles.chart}
          yAxisSuffix=" gl"
          fromZero
        />
      </View>

      {/* Workout Chart */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>💪 Workout Duration</Text>
        <BarChart
          data={{
            labels: labels,
            datasets: [{ data: workoutMinutes.length > 0 ? workoutMinutes : [0] }],
          }}
          width={screenWidth - 40}
          height={220}
          chartConfig={{
            ...chartConfig,
            color: (opacity = 1) => `rgba(102, 187, 106, ${opacity})`,
          }}
          style={styles.chart}
          yAxisSuffix=" m"
          fromZero
        />
      </View>

      {/* Calories Chart */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>🔥 Calories</Text>
        <LineChart
          data={{
            labels: labels,
            datasets: [
              {
                data: caloriesConsumed.length > 0 ? caloriesConsumed : [0],
                color: (opacity = 1) => `rgba(255, 112, 67, ${opacity})`,
                strokeWidth: 2,
              },
              {
                data: caloriesBurned.length > 0 ? caloriesBurned : [0],
                color: (opacity = 1) => `rgba(102, 187, 106, ${opacity})`,
                strokeWidth: 2,
              },
            ],
            legend: ['Consumed', 'Burned'],
          }}
          width={screenWidth - 40}
          height={220}
          chartConfig={chartConfig}
          style={styles.chart}
          bezier
          fromZero
        />
      </View>

      {/* Daily Breakdown */}
      <View style={styles.breakdownContainer}>
        <Text style={styles.sectionTitle}>Daily Breakdown</Text>
        {weeklyData.map((day, index) => {
          const date = new Date(day.date);
          const dayLabel = date.toLocaleDateString('en-US', { 
            weekday: 'short',
            month: 'short',
            day: 'numeric'
          });
          
          const dayCaloriesConsumed = day.meals.reduce((sum, m) => sum + m.calories, 0);
          const dayCaloriesBurned = day.workouts.reduce((sum, w) => sum + w.calories, 0);
          const dayWorkoutMinutes = day.workouts.reduce((sum, w) => sum + w.duration, 0);

          return (
            <View key={day.date} style={styles.dayCard}>
              <Text style={styles.dayTitle}>{dayLabel}</Text>
              <View style={styles.dayStats}>
                <View style={styles.dayStat}>
                  <Text style={styles.dayStatLabel}>Water</Text>
                  <Text style={styles.dayStatValue}>{day.water} gl</Text>
                </View>
                <View style={styles.dayStat}>
                  <Text style={styles.dayStatLabel}>Workout</Text>
                  <Text style={styles.dayStatValue}>{dayWorkoutMinutes} min</Text>
                </View>
                <View style={styles.dayStat}>
                  <Text style={styles.dayStatLabel}>Calories</Text>
                  <Text style={styles.dayStatValue}>
                    {dayCaloriesConsumed} / {dayCaloriesBurned}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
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
  loadingText: {
    fontSize: 16,
    color: '#aaa',
    textAlign: 'center',
    marginTop: 40,
  },
  summaryContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 12,
  },
  summaryCard: {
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
  summaryValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4FC3F7',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#aaa',
    marginTop: 4,
    textAlign: 'center',
  },
  chartContainer: {
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  chart: {
    borderRadius: 8,
  },
  breakdownContainer: {
    marginTop: 8,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  dayCard: {
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  dayStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  dayStat: {
    alignItems: 'center',
  },
  dayStatLabel: {
    fontSize: 12,
    color: '#aaa',
    marginBottom: 4,
  },
  dayStatValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4FC3F7',
  },
});
