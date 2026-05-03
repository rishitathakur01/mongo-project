# ⚡ FitPulse — Fitness Tracking & Health Monitoring System

A full-stack fitness tracker with MongoDB backend, Express API, and a dark industrial-themed UI.

---

## 📁 Project Structure

```
fitness-tracker/
├── server.js          # Express API server
├── models.js          # Mongoose schemas
├── seed.js            # Database seeder (100+ records)
├── package.json
├── .env.example
└── public/
    ├── index.html     # Main UI
    ├── style.css      # Dark theme styles
    └── app.js         # Frontend logic + Chart.js
```

---

## 🚀 Setup & Run

### Prerequisites
- Node.js 16+
- MongoDB running locally (`mongod`) **or** a MongoDB Atlas URI

### 1. Install dependencies
```bash
cd fitness-tracker
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env and set MONGO_URI if using Atlas
```

### 3. Seed the database (100+ records)
```bash
npm run seed
```
This creates:
- **5 users**
- **100 workouts** (20 per user)
- **100 health records** (20 per user)
- **125 diet entries** (25 per user)

### 4. Start the server
```bash
npm start
```

### 5. Open the app
Visit: **http://localhost:3000**

---

## 🗄️ MongoDB Collections

### Users
| Field | Type | Description |
|-------|------|-------------|
| name | String | Full name |
| age | Number | Age in years |
| gender | String | Male/Female/Other |
| email | String | Email address |
| height | Number | Height in cm |
| weight | Number | Weight in kg |
| goal | String | Fitness goal |
| joinDate | Date | Registration date |

### Workouts
| Field | Type | Description |
|-------|------|-------------|
| userId | ObjectId | Reference to User |
| date | Date | Workout date |
| type | String | Cardio/Strength/Yoga/HIIT/etc |
| duration | Number | Duration in minutes |
| caloriesBurned | Number | Calories burned |
| intensity | String | low/medium/high |
| exercises | Array | Exercise details |

### Health Records
| Field | Type | Description |
|-------|------|-------------|
| userId | ObjectId | Reference to User |
| date | Date | Record date |
| weight | Number | Weight in kg |
| bmi | Number | Body Mass Index |
| bloodPressureSystolic | Number | BP systolic |
| bloodPressureDiastolic | Number | BP diastolic |
| heartRate | Number | Heart rate bpm |
| sleepHours | Number | Sleep duration |
| stepsCount | Number | Daily steps |
| waterIntake | Number | Water in liters |
| mood | String | excellent/good/average/poor |

### Diet Plans
| Field | Type | Description |
|-------|------|-------------|
| userId | ObjectId | Reference to User |
| date | Date | Meal date |
| mealType | String | breakfast/lunch/dinner/snack |
| foodItem | String | Food name |
| calories | Number | Caloric content |
| protein | Number | Protein in grams |
| carbs | Number | Carbohydrates in grams |
| fat | Number | Fat in grams |

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/users | List all users |
| POST | /api/users | Add new user |
| PUT | /api/users/:id | Update user |
| DELETE | /api/users/:id | Delete user + data |
| GET | /api/workouts | List workouts (filter: userId, type) |
| POST | /api/workouts | Log workout |
| DELETE | /api/workouts/:id | Delete workout |
| GET | /api/health | List health records |
| POST | /api/health | Add health record |
| GET | /api/diet | List diet entries |
| POST | /api/diet | Add meal |
| DELETE | /api/diet/:id | Delete meal |
| GET | /api/analytics/summary | Full analytics data |
| GET | /api/analytics/weight-trend | Weight trend data |

---

## ✨ Features

- 📊 **Analytics Dashboard** — Weekly activity, workout types, weight trends, nutrition charts
- 👥 **User Management** — CRUD operations for fitness users
- 💪 **Workout History** — Log and filter workouts by type and user
- 🩺 **Health Records** — Track vitals: BP, heart rate, BMI, sleep, steps
- 🥗 **Diet Plans** — Log meals with full macro breakdown
- 🔍 **Per-user filtering** — Filter all views by selected user
- 📱 **Responsive** — Works on mobile and desktop
