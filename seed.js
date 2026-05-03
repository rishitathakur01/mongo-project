const mongoose = require('mongoose');
const { User, Workout, HealthRecord, DietPlan } = require('./models');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/fitness_tracker';

const workoutTypes = ['Cardio', 'Strength', 'Yoga', 'HIIT', 'Cycling', 'Swimming', 'Pilates', 'Boxing'];
const moods = ['excellent', 'good', 'average', 'poor'];
const goals = ['Lose Weight', 'Gain Muscle', 'Maintain', 'Build Endurance', 'Flexibility'];
const intensities = ['low', 'medium', 'high'];
const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];

const exerciseLibrary = {
  Strength: ['Bench Press', 'Squat', 'Deadlift', 'Pull-up', 'Shoulder Press', 'Bicep Curl', 'Tricep Dip', 'Leg Press'],
  Cardio: ['Treadmill Run', 'Elliptical', 'Jump Rope', 'Stair Climber', 'Rowing Machine'],
  HIIT: ['Burpees', 'Mountain Climbers', 'Box Jumps', 'Kettlebell Swing', 'Battle Ropes'],
  Yoga: ['Sun Salutation', 'Warrior I', 'Downward Dog', 'Tree Pose', 'Child\'s Pose'],
  Cycling: ['Sprint Intervals', 'Hill Climb', 'Steady State', 'Recovery Ride'],
  Swimming: ['Freestyle', 'Backstroke', 'Breaststroke', 'Butterfly', 'Kickboard'],
  Pilates: ['Hundred', 'Roll Up', 'Leg Circles', 'Plank', 'Side Kick'],
  Boxing: ['Jab-Cross', 'Hook', 'Uppercut', 'Footwork Drill', 'Heavy Bag']
};

const foodItems = [
  { name: 'Oatmeal with Berries', calories: 320, protein: 12, carbs: 58, fat: 6, fiber: 8 },
  { name: 'Scrambled Eggs', calories: 220, protein: 18, carbs: 2, fat: 15, fiber: 0 },
  { name: 'Greek Yogurt', calories: 150, protein: 17, carbs: 12, fat: 3, fiber: 0 },
  { name: 'Banana', calories: 105, protein: 1, carbs: 27, fat: 0, fiber: 3 },
  { name: 'Chicken Breast', calories: 280, protein: 53, carbs: 0, fat: 6, fiber: 0 },
  { name: 'Brown Rice', calories: 215, protein: 5, carbs: 45, fat: 2, fiber: 4 },
  { name: 'Salmon Fillet', calories: 367, protein: 40, carbs: 0, fat: 22, fiber: 0 },
  { name: 'Broccoli', calories: 55, protein: 4, carbs: 11, fat: 1, fiber: 5 },
  { name: 'Sweet Potato', calories: 180, protein: 4, carbs: 41, fat: 0, fiber: 7 },
  { name: 'Almonds', calories: 164, protein: 6, carbs: 6, fat: 14, fiber: 4 },
  { name: 'Protein Shake', calories: 250, protein: 30, carbs: 20, fat: 5, fiber: 2 },
  { name: 'Avocado Toast', calories: 280, protein: 9, carbs: 32, fat: 15, fiber: 9 },
  { name: 'Tuna Salad', calories: 200, protein: 28, carbs: 6, fat: 8, fiber: 2 },
  { name: 'Quinoa Bowl', calories: 340, protein: 14, carbs: 58, fat: 8, fiber: 7 },
  { name: 'Cottage Cheese', calories: 120, protein: 14, carbs: 6, fat: 5, fiber: 0 },
  { name: 'Mixed Nuts', calories: 190, protein: 5, carbs: 8, fat: 17, fiber: 3 },
  { name: 'Spinach Salad', calories: 85, protein: 6, carbs: 12, fat: 2, fiber: 4 },
  { name: 'Turkey Wrap', calories: 310, protein: 24, carbs: 35, fat: 8, fiber: 3 },
  { name: 'Pasta with Marinara', calories: 380, protein: 14, carbs: 72, fat: 6, fiber: 5 },
  { name: 'Lentil Soup', calories: 230, protein: 18, carbs: 38, fat: 2, fiber: 16 }
];

const users = [
  { name: 'Arjun Sharma', age: 28, gender: 'Male', email: 'arjun@fit.com', height: 175, weight: 78, goal: 'Gain Muscle' },
  { name: 'Priya Patel', age: 25, gender: 'Female', email: 'priya@fit.com', height: 162, weight: 58, goal: 'Lose Weight' },
  { name: 'Rohan Mehta', age: 32, gender: 'Male', email: 'rohan@fit.com', height: 180, weight: 85, goal: 'Build Endurance' },
  { name: 'Sneha Kapoor', age: 29, gender: 'Female', email: 'sneha@fit.com', height: 165, weight: 62, goal: 'Maintain' },
  { name: 'Vikram Singh', age: 35, gender: 'Male', email: 'vikram@fit.com', height: 178, weight: 90, goal: 'Lose Weight' }
];

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(1));
}

function daysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  await User.deleteMany({});
  await Workout.deleteMany({});
  await HealthRecord.deleteMany({});
  await DietPlan.deleteMany({});
  console.log('Cleared existing data');

  const createdUsers = await User.insertMany(users.map((u, i) => ({
    ...u,
    joinDate: daysAgo(60 + i * 10),
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.name}`
  })));
  console.log(`Created ${createdUsers.length} users`);

  const workouts = [];
  const healthRecords = [];
  const dietPlans = [];

  for (const user of createdUsers) {
    // Generate 20 workouts per user = 100 total
    for (let i = 0; i < 20; i++) {
      const type = workoutTypes[randomBetween(0, workoutTypes.length - 1)];
      const exList = exerciseLibrary[type] || exerciseLibrary['Strength'];
      const numExercises = randomBetween(2, 5);
      const exercises = [];
      for (let e = 0; e < numExercises; e++) {
        exercises.push({
          name: exList[randomBetween(0, exList.length - 1)],
          sets: randomBetween(2, 5),
          reps: randomBetween(8, 20),
          weight: randomBetween(10, 100),
          duration: randomBetween(30, 180)
        });
      }
      workouts.push({
        userId: user._id,
        date: daysAgo(randomBetween(0, 55)),
        type,
        name: `${type} Session`,
        duration: randomBetween(20, 90),
        caloriesBurned: randomBetween(150, 700),
        intensity: intensities[randomBetween(0, 2)],
        exercises,
        notes: `Great ${type.toLowerCase()} workout!`
      });
    }

    // Generate 20 health records per user = 100 total
    for (let i = 0; i < 20; i++) {
      const baseWeight = user.weight;
      healthRecords.push({
        userId: user._id,
        date: daysAgo(i * 2 + randomBetween(0, 1)),
        weight: randomFloat(baseWeight - 3, baseWeight + 3),
        bmi: randomFloat(20, 30),
        bloodPressureSystolic: randomBetween(110, 135),
        bloodPressureDiastolic: randomBetween(70, 90),
        heartRate: randomBetween(58, 95),
        bloodSugar: randomBetween(80, 120),
        sleepHours: randomFloat(5.5, 9),
        stepsCount: randomBetween(3000, 18000),
        waterIntake: randomFloat(1.5, 3.5),
        mood: moods[randomBetween(0, 3)]
      });
    }

    // Generate 25 diet entries per user = 125 total
    for (let i = 0; i < 25; i++) {
      const food = foodItems[randomBetween(0, foodItems.length - 1)];
      dietPlans.push({
        userId: user._id,
        date: daysAgo(randomBetween(0, 25)),
        mealType: mealTypes[randomBetween(0, 3)],
        foodItem: food.name,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
        fiber: food.fiber,
        quantity: `${randomBetween(1, 2)} serving(s)`
      });
    }
  }

  await Workout.insertMany(workouts);
  await HealthRecord.insertMany(healthRecords);
  await DietPlan.insertMany(dietPlans);

  console.log(`Seeded: ${workouts.length} workouts, ${healthRecords.length} health records, ${dietPlans.length} diet plans`);
  console.log('✅ Seed complete!');
  await mongoose.disconnect();
}

seed().catch(console.error);
