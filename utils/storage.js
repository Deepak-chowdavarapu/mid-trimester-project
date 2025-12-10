import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage Keys
const KEYS = {
  WORKOUTS: 'workouts',
  MEALS: 'meals',
  WATER: 'water',
  GOALS: 'goals',
  LAST_RESET: 'lastReset',
};

// Get today's date string (YYYY-MM-DD)
export const getTodayString = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

// Check if data needs reset (new day)
export const checkAndResetDaily = async () => {
  try {
    const lastReset = await AsyncStorage.getItem(KEYS.LAST_RESET);
    const today = getTodayString();
    
    if (lastReset !== today) {
      // Reset daily data
      await AsyncStorage.setItem(KEYS.WORKOUTS, JSON.stringify([]));
      await AsyncStorage.setItem(KEYS.MEALS, JSON.stringify([]));
      await AsyncStorage.setItem(KEYS.WATER, JSON.stringify(0));
      await AsyncStorage.setItem(KEYS.LAST_RESET, today);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error checking daily reset:', error);
    return false;
  }
};

// Workouts
export const getWorkouts = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.WORKOUTS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting workouts:', error);
    return [];
  }
};

export const addWorkout = async (workout) => {
  try {
    const workouts = await getWorkouts();
    const newWorkout = {
      ...workout,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    };
    workouts.push(newWorkout);
    await AsyncStorage.setItem(KEYS.WORKOUTS, JSON.stringify(workouts));
    return newWorkout;
  } catch (error) {
    console.error('Error adding workout:', error);
    throw error;
  }
};

export const deleteWorkout = async (id) => {
  try {
    const workouts = await getWorkouts();
    const filtered = workouts.filter(w => w.id !== id);
    await AsyncStorage.setItem(KEYS.WORKOUTS, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting workout:', error);
    throw error;
  }
};

// Meals
export const getMeals = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.MEALS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting meals:', error);
    return [];
  }
};

export const addMeal = async (meal) => {
  try {
    const meals = await getMeals();
    const newMeal = {
      ...meal,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    };
    meals.push(newMeal);
    await AsyncStorage.setItem(KEYS.MEALS, JSON.stringify(meals));
    return newMeal;
  } catch (error) {
    console.error('Error adding meal:', error);
    throw error;
  }
};

export const deleteMeal = async (id) => {
  try {
    const meals = await getMeals();
    const filtered = meals.filter(m => m.id !== id);
    await AsyncStorage.setItem(KEYS.MEALS, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting meal:', error);
    throw error;
  }
};

// Water
export const getWater = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.WATER);
    return data ? parseInt(data) : 0;
  } catch (error) {
    console.error('Error getting water:', error);
    return 0;
  }
};

export const addWater = async (amount) => {
  try {
    const current = await getWater();
    const newAmount = current + amount;
    await AsyncStorage.setItem(KEYS.WATER, newAmount.toString());
    return newAmount;
  } catch (error) {
    console.error('Error adding water:', error);
    throw error;
  }
};

export const setWater = async (amount) => {
  try {
    await AsyncStorage.setItem(KEYS.WATER, amount.toString());
    return amount;
  } catch (error) {
    console.error('Error setting water:', error);
    throw error;
  }
};

// Goals
export const getGoals = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.GOALS);
    return data ? JSON.parse(data) : {
      waterGoal: 8, // 8 glasses
      calorieGoal: 2000,
      workoutGoal: 30, // 30 minutes
    };
  } catch (error) {
    console.error('Error getting goals:', error);
    return {
      waterGoal: 8,
      calorieGoal: 2000,
      workoutGoal: 30,
    };
  }
};

export const setGoals = async (goals) => {
  try {
    await AsyncStorage.setItem(KEYS.GOALS, JSON.stringify(goals));
  } catch (error) {
    console.error('Error setting goals:', error);
    throw error;
  }
};

// Weekly History
export const saveHistoryForDate = async (date) => {
  try {
    const workouts = await getWorkouts();
    const meals = await getMeals();
    const water = await getWater();
    
    const historyKey = `history_${date}`;
    const historyData = {
      workouts,
      meals,
      water,
      date,
    };
    
    await AsyncStorage.setItem(historyKey, JSON.stringify(historyData));
  } catch (error) {
    console.error('Error saving history:', error);
  }
};

export const getWeeklyHistory = async () => {
  try {
    const history = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      
      const historyKey = `history_${dateString}`;
      const data = await AsyncStorage.getItem(historyKey);
      
      if (data) {
        history.push(JSON.parse(data));
      } else {
        history.push({
          workouts: [],
          meals: [],
          water: 0,
          date: dateString,
        });
      }
    }
    
    return history;
  } catch (error) {
    console.error('Error getting weekly history:', error);
    return [];
  }
};
