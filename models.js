const mongoose = require('mongoose');

// User Schema
const userSchema = new mongoose.Schema({
  name: String,
  age: Number,
  gender: String,
  email: String,
  height: Number, // cm
  weight: Number, // kg
  goal: String,   // lose weight, gain muscle, maintain, endurance
  joinDate: Date,
  avatar: String
}, { timestamps: true });

// Workout Schema
const workoutSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: Date,
  type: String,       // cardio, strength, yoga, HIIT, cycling, swimming
  name: String,
  duration: Number,   // minutes
  caloriesBurned: Number,
  intensity: String,  // low, medium, high
  exercises: [{
    name: String,
    sets: Number,
    reps: Number,
    weight: Number,   // kg
    duration: Number  // seconds
  }],
  notes: String
}, { timestamps: true });

// Health Record Schema
const healthRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: Date,
  weight: Number,
  bmi: Number,
  bloodPressureSystolic: Number,
  bloodPressureDiastolic: Number,
  heartRate: Number,
  bloodSugar: Number,
  sleepHours: Number,
  stepsCount: Number,
  waterIntake: Number, // liters
  mood: String         // excellent, good, average, poor
}, { timestamps: true });

// Diet Plan Schema
const dietPlanSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: Date,
  mealType: String,  // breakfast, lunch, dinner, snack
  foodItem: String,
  calories: Number,
  protein: Number,   // grams
  carbs: Number,     // grams
  fat: Number,       // grams
  fiber: Number,     // grams
  quantity: String
}, { timestamps: true });

module.exports = {
  User: mongoose.model('User', userSchema),
  Workout: mongoose.model('Workout', workoutSchema),
  HealthRecord: mongoose.model('HealthRecord', healthRecordSchema),
  DietPlan: mongoose.model('DietPlan', dietPlanSchema)
};
