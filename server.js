const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const { User, Workout, HealthRecord, DietPlan } = require('./models');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/fitness_tracker';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err));

// ── USERS ──────────────────────────────────────────────
app.get('/api/users', async (req, res) => {
  const users = await User.find().sort({ name: 1 });
  res.json(users);
});

app.post('/api/users', async (req, res) => {
  const user = await User.create({ ...req.body, joinDate: new Date() });
  res.json(user);
});

app.put('/api/users/:id', async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(user);
});

app.delete('/api/users/:id', async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  await Workout.deleteMany({ userId: req.params.id });
  await HealthRecord.deleteMany({ userId: req.params.id });
  await DietPlan.deleteMany({ userId: req.params.id });
  res.json({ success: true });
});

// ── WORKOUTS ────────────────────────────────────────────
app.get('/api/workouts', async (req, res) => {
  const filter = {};
  if (req.query.userId) filter.userId = req.query.userId;
  if (req.query.type) filter.type = req.query.type;
  const workouts = await Workout.find(filter).sort({ date: -1 }).limit(200);
  res.json(workouts);
});

app.post('/api/workouts', async (req, res) => {
  const workout = await Workout.create({ ...req.body, date: new Date(req.body.date || Date.now()) });
  res.json(workout);
});

app.delete('/api/workouts/:id', async (req, res) => {
  await Workout.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// ── HEALTH RECORDS ─────────────────────────────────────
app.get('/api/health', async (req, res) => {
  const filter = {};
  if (req.query.userId) filter.userId = req.query.userId;
  const records = await HealthRecord.find(filter).sort({ date: -1 }).limit(200);
  res.json(records);
});

app.post('/api/health', async (req, res) => {
  const record = await HealthRecord.create({ ...req.body, date: new Date(req.body.date || Date.now()) });
  res.json(record);
});

// ── DIET PLANS ─────────────────────────────────────────
app.get('/api/diet', async (req, res) => {
  const filter = {};
  if (req.query.userId) filter.userId = req.query.userId;
  const plans = await DietPlan.find(filter).sort({ date: -1 }).limit(200);
  res.json(plans);
});

app.post('/api/diet', async (req, res) => {
  const plan = await DietPlan.create({ ...req.body, date: new Date(req.body.date || Date.now()) });
  res.json(plan);
});

app.delete('/api/diet/:id', async (req, res) => {
  await DietPlan.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// ── ANALYTICS ──────────────────────────────────────────
app.get('/api/analytics/summary', async (req, res) => {
  const userId = req.query.userId;
  const filter = userId ? { userId } : {};

  const [totalUsers, totalWorkouts, totalHealth, totalDiet] = await Promise.all([
    User.countDocuments(),
    Workout.countDocuments(filter),
    HealthRecord.countDocuments(filter),
    DietPlan.countDocuments(filter)
  ]);

  const caloriesAgg = await Workout.aggregate([
    { $match: userId ? { userId: new mongoose.Types.ObjectId(userId) } : {} },
    { $group: { _id: null, total: { $sum: '$caloriesBurned' }, avg: { $avg: '$caloriesBurned' } } }
  ]);

  const workoutTypeAgg = await Workout.aggregate([
    { $match: userId ? { userId: new mongoose.Types.ObjectId(userId) } : {} },
    { $group: { _id: '$type', count: { $sum: 1 }, totalCals: { $sum: '$caloriesBurned' } } },
    { $sort: { count: -1 } }
  ]);

  const weeklyActivity = await Workout.aggregate([
    { $match: userId ? { userId: new mongoose.Types.ObjectId(userId) } : {} },
    {
      $group: {
        _id: {
          week: { $week: '$date' },
          year: { $year: '$date' }
        },
        workouts: { $sum: 1 },
        calories: { $sum: '$caloriesBurned' },
        duration: { $sum: '$duration' }
      }
    },
    { $sort: { '_id.year': -1, '_id.week': -1 } },
    { $limit: 8 }
  ]);

  const latestHealth = userId
    ? await HealthRecord.findOne({ userId }).sort({ date: -1 })
    : await HealthRecord.findOne().sort({ date: -1 });

  const avgSteps = await HealthRecord.aggregate([
    { $match: userId ? { userId: new mongoose.Types.ObjectId(userId) } : {} },
    { $group: { _id: null, avg: { $avg: '$stepsCount' }, avgSleep: { $avg: '$sleepHours' }, avgWater: { $avg: '$waterIntake' } } }
  ]);

  const dietCalories = await DietPlan.aggregate([
    { $match: userId ? { userId: new mongoose.Types.ObjectId(userId) } : {} },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
        totalCals: { $sum: '$calories' },
        totalProtein: { $sum: '$protein' },
        totalCarbs: { $sum: '$carbs' },
        totalFat: { $sum: '$fat' }
      }
    },
    { $sort: { _id: -1 } },
    { $limit: 14 }
  ]);

  res.json({
    totals: { totalUsers, totalWorkouts, totalHealth, totalDiet },
    calories: caloriesAgg[0] || { total: 0, avg: 0 },
    workoutTypes: workoutTypeAgg,
    weeklyActivity: weeklyActivity.reverse(),
    latestHealth,
    avgStats: avgSteps[0] || { avg: 0, avgSleep: 0, avgWater: 0 },
    dietCalories: dietCalories.reverse()
  });
});

app.get('/api/analytics/weight-trend', async (req, res) => {
  const userId = req.query.userId;
  const filter = userId ? { userId } : {};
  const records = await HealthRecord.find(filter).sort({ date: 1 }).select('date weight userId').limit(100);
  res.json(records);
});

app.listen(PORT, () => console.log(`🚀 Fitness Tracker running on http://localhost:${PORT}`));
