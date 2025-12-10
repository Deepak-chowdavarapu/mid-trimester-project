# FitTrack Pro - Fitness & Diet App

A comprehensive fitness and diet tracking application built with React Native and Expo.

## Features

 **Dashboard** - Overview of daily progress with visual indicators
 **Workout Tracker** - Log workouts with type, duration, and calories burned
 **Water Tracker** - Track daily water intake with visual glass representation
 **Meal Tracker** - Log meals and track calorie consumption
 **Weekly Report** - View 7-day analytics with charts and graphs
 **Profile & Settings** - Set daily goals and manage notifications
 **Daily Reset** - Automatic data reset at midnight
 **Notifications** - Water and workout reminders
 **Data Persistence** - All data stored locally with AsyncStorage

## Installation

All dependencies are already installed. The project includes:
- expo-notifications
- @react-native-async-storage/async-storage
- react-native-chart-kit
- react-native-svg
- @react-navigation/native
- @react-navigation/bottom-tabs
- react-native-screens
- react-native-safe-area-context

## Running the App

### Start the development server:
```
npm start
```

### Run on specific platform:
```
npm run android  # Android
npm run ios      # iOS (requires Mac)
npm run web      # Web browser
```

## App Structure

### Screens
1. **Dashboard** - Main overview with progress indicators
2. **Workout Tracker** - Add and manage workouts
3. **Water Tracker** - Track water consumption
4. **Meal Tracker** - Log meals and calories
5. **Weekly Report** - Charts showing 7-day trends
6. **Profile** - Goal settings and notifications

### Data Models
- **Workout**: { type, duration, calories, id, timestamp }
- **Meal**: { food, calories, id, timestamp }
- **Goals**: { waterGoal, calorieGoal, workoutGoal }

### Key Features

#### Daily Trackers
- Automatically reset at midnight
- Store daily data in AsyncStorage
- Save history for weekly reports

#### Goal System
- Set daily water goal (glasses)
- Set daily calorie goal (kcal)
- Set daily workout goal (minutes)
- Visual progress indicators showing % achieved

#### Weekly Analytics
- Aggregate 7-day data
- Line and bar charts
- Daily breakdown view
- Calculate averages and totals

#### Notifications
- Water reminders (every 2 hours, 8 AM - 8 PM)
- Workout reminders (customizable time)
- Notification permissions handling

## Usage Tips

1. **Set Your Goals First**: Go to Profile screen and set your daily goals
2. **Enable Notifications**: Turn on reminders in Profile settings
3. **Log Throughout the Day**: Add workouts, meals, and water as you go
4. **Check Progress**: Dashboard shows real-time progress towards goals
5. **Review Weekly**: View Weekly Report to see trends and patterns

## Technical Details

### Storage
- Uses AsyncStorage for local data persistence
- Separate storage keys for workouts, meals, water, goals, and history
- Automatic daily reset with date checking
- History saved for 7-day reporting

### Notifications
- Expo Notifications for local notifications
- Configurable reminder times
- Permission handling for Android and iOS
- Background scheduling support

### Charts
- react-native-chart-kit for data visualization
- Bar charts for water and workout tracking
- Line charts for calorie trends
- Responsive chart sizing

## Screens Overview

- **Dashboard**: Real-time progress tracking
- **Workout**: Log exercises with multiple workout types
- **Water**: Visual glass representation with add/remove controls
- **Meals**: Calorie tracking with quick-add buttons
- **Report**: Weekly analytics with multiple chart types
- **Profile**: Settings and goal management

## Checklist Completion

 Goal setting
 Graph analytics  
 Notifications
 Profile tracking
 Daily reset functionality
 AsyncStorage data persistence
 7-day weekly reporting
 Progress percentage calculations
 All 6 screens implemented

## App Version
Version 1.0.0
