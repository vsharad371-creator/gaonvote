# 🏛️ GaonVote - Gram Panchayat Digital Election System

> Apne gaon ke pradhan ka chunav karein — Safe, Secure, aur Transparent

---

## 📁 Project Structure

```
gaonvote/
├── backend/                 ← Node.js + Express + MongoDB
│   ├── models/
│   │   ├── User.js         ← User schema (voters + admin)
│   │   ├── Candidate.js    ← Election candidates
│   │   └── Election.js     ← Election settings
│   ├── routes/
│   │   ├── auth.js         ← Register, OTP, Login APIs
│   │   ├── admin.js        ← Admin management APIs
│   │   └── vote.js         ← Voting & results APIs
│   ├── middleware/
│   │   └── auth.js         ← JWT auth middleware
│   ├── server.js           ← Main server
│   ├── seed.js             ← Sample data seeder
│   └── .env
│
└── frontend/               ← React.js + Tailwind CSS
    └── src/
        ├── pages/
        │   ├── Home.js          ← Landing page
        │   ├── Register.js      ← User registration + OTP
        │   ├── Login.js         ← OTP login
        │   ├── AdminLogin.js    ← Admin password login
        │   ├── Vote.js          ← Voting page
        │   ├── Results.js       ← Live results + charts
        │   └── AdminDashboard.js ← Full admin panel
        ├── components/
        │   └── Navbar.js
        ├── context/
        │   └── AuthContext.js   ← Global auth state
        └── utils/
            └── api.js           ← Axios instance
```

---

## 🚀 Local Setup

### Step 1: MongoDB Install/Setup
Option A - Local: https://www.mongodb.com/try/download/community
Option B - Cloud (Free): https://cloud.mongodb.com (MongoDB Atlas)

### Step 2: Backend Setup
```bash
cd backend
npm install
```

`.env` file banayein:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/gaonvote
JWT_SECRET=gaonvote_super_secret_key_2025
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

Sample data seed karein (Admin + Candidates create hoga):
```bash
node seed.js
```

Server start karein:
```bash
npm run dev
```

### Step 3: Frontend Setup
```bash
cd frontend
npm install
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

`.env` file banayein:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Frontend start karein:
```bash
npm start
```

App open karein: http://localhost:3000

---

## 👑 Admin Credentials (After Seed)
- **Mobile:** 9999999999
- **Password:** admin123
- **Login URL:** /admin-login

---

## 📱 App Flow

```
User → Register (naam + mobile + gaon) → OTP verify
                                              ↓
                                    Status: Pending
                                              ↓
Admin → Approve User
                  ↓
       User → OTP Login → Vote Page
                                ↓
                   Election Active? → Select Candidate → Vote!
                                                            ↓
                                                    Results Page 📊
```

---

## 🌐 Deployment

### Backend → Render.com (Free)

1. GitHub par backend folder push karein
2. https://render.com → New → Web Service
3. Connect GitHub repo
4. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
5. Environment Variables add karein:
   ```
   MONGO_URI = (MongoDB Atlas connection string)
   JWT_SECRET = gaonvote_prod_secret_key_xyz
   FRONTEND_URL = https://your-app.vercel.app
   NODE_ENV = production
   PORT = 5000
   ```
6. Deploy → Backend URL milega (e.g., https://gaonvote-api.onrender.com)

### Frontend → Vercel (Free)

1. GitHub par frontend folder push karein
2. https://vercel.com → New Project → Import
3. Framework: Create React App
4. Environment Variables:
   ```
   REACT_APP_API_URL = https://gaonvote-api.onrender.com/api
   ```
5. Deploy!

### MongoDB Atlas Setup (Free)
1. https://cloud.mongodb.com → Create Account
2. Create Cluster (Free M0)
3. Database Access → Add User
4. Network Access → Allow All (0.0.0.0/0)
5. Connect → Connection String copy karein
6. Render ke MONGO_URI mein paste karein

---

## 🔐 Security Features
- JWT Token Authentication (7 day expiry)
- Bcrypt password hashing
- Duplicate mobile number prevention
- Admin-only route protection
- One vote per user enforcement
- OTP expiry (10 minutes)

---

## 📊 APIs Reference

### Auth APIs
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/register | New user register |
| POST | /api/auth/verify-otp | OTP verify (registration) |
| POST | /api/auth/send-otp | Login OTP bhejein |
| POST | /api/auth/login-verify | Login OTP verify |
| POST | /api/auth/admin-login | Admin login |
| GET | /api/auth/me | Current user info |

### Admin APIs (JWT Required)
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/admin/users | Sabhi users list |
| PUT | /api/admin/users/:id/verify | Approve/Reject user |
| DELETE | /api/admin/users/:id | User delete |
| GET/POST | /api/admin/candidates | Candidates list/add |
| PUT/DELETE | /api/admin/candidates/:id | Edit/Delete candidate |
| GET | /api/admin/election | Election status |
| PUT | /api/admin/election/toggle | Start/Stop election |
| PUT | /api/admin/election/reset | Reset all votes |
| GET | /api/admin/stats | Analytics |

### Vote APIs
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/vote/candidates | Candidates + results |
| GET | /api/vote/election-status | Chunav status |
| POST | /api/vote/cast | Vote cast (JWT required) |

---

Made with ❤️ for Indian Villages | GaonVote v1.0
