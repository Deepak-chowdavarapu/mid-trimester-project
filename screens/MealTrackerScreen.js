import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getMeals, addMeal, deleteMeal, getGoals } from '../utils/storage';

export default function MealTrackerScreen() {
  const [meals, setMeals] = useState([]);
  const [goals, setGoalsState] = useState({ calorieGoal: 2000 });
  const [modalVisible, setModalVisible] = useState(false);
  const [food, setFood] = useState('');
  const [calories, setCalories] = useState('');

  const loadData = async () => {
    const [mealsData, goalsData] = await Promise.all([
      getMeals(),
      getGoals(),
    ]);
    setMeals(mealsData);
    setGoalsState(goalsData);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleAddMeal = async () => {
    if (!food || !calories) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      await addMeal({
        food: food.trim(),
        calories: parseInt(calories),
      });
      setModalVisible(false);
      setFood('');
      setCalories('');
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to add meal');
    }
  };

  const handleDeleteMeal = (id) => {
    Alert.alert(
      'Delete Meal',
      'Are you sure you want to delete this meal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteMeal(id);
            loadData();
          },
        },
      ]
    );
  };

  const totalCalories = meals.reduce((sum, m) => sum + m.calories, 0);
  const percentage = Math.min((totalCalories / goals.calorieGoal) * 100, 100);
  const remaining = Math.max(goals.calorieGoal - totalCalories, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Meal Tracker</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addButtonText}>+ Add Meal</Text>
        </TouchableOpacity>
      </View>

      {/* Calorie Summary */}
      <View style={styles.summaryContainer}>
        <View style={styles.calorieDisplay}>
          <Text style={styles.calorieValue}>{totalCalories}</Text>
          <Text style={styles.calorieLabel}>/ {goals.calorieGoal} kcal</Text>
        </View>
        
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${percentage}%` }]} />
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{Math.round(percentage)}%</Text>
            <Text style={styles.statLabel}>Consumed</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{remaining}</Text>
            <Text style={styles.statLabel}>Remaining</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{meals.length}</Text>
            <Text style={styles.statLabel}>Meals</Text>
          </View>
        </View>
      </View>

      {/* Meals List */}
      <ScrollView style={styles.listContainer}>
        <Text style={styles.sectionTitle}>Today's Meals</Text>
        {meals.length === 0 ? (
          <Text style={styles.emptyText}>No meals logged today. Start tracking!</Text>
        ) : (
          meals.map((meal) => (
            <View key={meal.id} style={styles.mealItem}>
              <View style={styles.mealInfo}>
                <Text style={styles.mealFood}>{meal.food}</Text>
                <Text style={styles.mealCalories}>{meal.calories} kcal</Text>
              </View>
              <TouchableOpacity
                onPress={() => handleDeleteMeal(meal.id)}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      {/* Add Meal Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Meal</Text>

            <Text style={styles.label}>Food / Meal Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Chicken Salad"
              value={food}
              onChangeText={setFood}
            />

            <Text style={styles.label}>Calories</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., 350"
              keyboardType="numeric"
              value={calories}
              onChangeText={setCalories}
            />

            <View style={styles.quickCalories}>
              <Text style={styles.quickLabel}>Quick Add:</Text>
              <View style={styles.quickButtons}>
                {[100, 200, 300, 400, 500].map((cal) => (
                  <TouchableOpacity
                    key={cal}
                    style={styles.quickButton}
                    onPress={() => setCalories(cal.toString())}
                  >
                    <Text style={styles.quickButtonText}>{cal}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setModalVisible(false);
                  setFood('');
                  setCalories('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleAddMeal}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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
  addButton: {
    backgroundColor: '#FF7043',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    shadowColor: '#FF7043',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  summaryContainer: {
    padding: 20,
    backgroundColor: '#1a1a1a',
    marginTop: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  calorieDisplay: {
    alignItems: 'center',
    marginBottom: 16,
  },
  calorieValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FF7043',
  },
  calorieLabel: {
    fontSize: 18,
    color: '#aaa',
  },
  progressBar: {
    height: 12,
    backgroundColor: '#2a2a2a',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF7043',
    borderRadius: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: '#aaa',
    marginTop: 4,
  },
  listContainer: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  mealItem: {
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  mealInfo: {
    flex: 1,
  },
  mealFood: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  mealCalories: {
    fontSize: 14,
    color: '#FF7043',
    fontWeight: '500',
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF5252',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF5252',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 40,
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#1e1e1e',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#fff',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#2a2a2a',
    color: '#fff',
  },
  quickCalories: {
    marginVertical: 12,
  },
  quickLabel: {
    fontSize: 14,
    color: '#aaa',
    marginBottom: 8,
  },
  quickButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    backgroundColor: '#2a2a2a',
    borderWidth: 1,
    borderColor: '#333',
  },
  quickButtonText: {
    color: '#aaa',
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: '#2a2a2a',
    borderWidth: 1,
    borderColor: '#333',
  },
  cancelButtonText: {
    color: '#aaa',
    fontWeight: '700',
  },
  saveButton: {
    backgroundColor: '#FF7043',
    shadowColor: '#FF7043',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
});
