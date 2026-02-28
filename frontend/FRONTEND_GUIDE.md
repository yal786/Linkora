# Linkora Frontend Setup Guide

## Complete Frontend Structure

```
frontend/
├── src/
│   ├── components/
│   │   └── ProtectedRoute.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── pages/
│   │   ├── Landing.jsx
│   │   ├── Landing.css
│   │   ├── Auth.jsx
│   │   ├── Auth.css
│   │   ├── ProfileSetup.jsx
│   │   ├── ProfileSetup.css
│   │   ├── Dashboard.jsx
│   │   └── Dashboard.css
│   ├── services/
│   │   └── api.js
│   ├── utils/
│   │   └── supabaseClient.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env
├── package.json
└── vite.config.js
```

## Setup Steps

### 1. Update .env file

```env
VITE_SUPABASE_URL=your_actual_supabase_url
VITE_SUPABASE_ANON_KEY=your_actual_supabase_anon_key
VITE_API_URL=http://localhost:5000/api
```

### 2. Install Dependencies (Already Done)

```bash
npm install
```

Dependencies installed:
- react
- react-dom
- react-router-dom
- axios
- @supabase/supabase-js

### 3. Start Development Server

```bash
npm run dev
```

Frontend will run on: http://localhost:5173

## Application Flow

### 1. Landing Page (/)
- Clean hero section with tagline
- "Start Connecting" button
- Auto-redirects to dashboard if user is logged in

### 2. Auth Page (/auth)
- Toggle between Login and Signup
- Uses Supabase authentication
- On signup: redirects to profile setup
- On login: redirects to dashboard

### 3. Profile Setup (/profile-setup)
- First-time onboarding (mandatory)
- Collects:
  - Full name, age, gender
  - Department, year, designation
  - Bio
  - Skills (tech + soft)
  - LinkedIn, Instagram (optional)
- Validates all required fields
- Saves to backend via API
- Redirects to dashboard on success

### 4. Dashboard (/dashboard)
- Protected route (requires authentication + complete profile)
- Shows user profile summary
- Quick access cards:
  - Feed
  - Find Collaborators
  - Events
  - Communities
  - My Profile
  - Messages

## Key Features Implemented

### Authentication Context
- Manages user session state
- Stores access token in localStorage
- Auto-fetches user profile
- Provides logout functionality
- Listens to Supabase auth state changes

### Protected Routes
- Checks if user is authenticated
- Verifies profile completion
- Redirects to appropriate page:
  - No user → /auth
  - Incomplete profile → /profile-setup
  - Complete profile → Allow access

### API Service
- Centralized axios instance
- Auto-attaches Bearer token to all requests
- Base URL configured from environment

### Form Validation
- Required field checks
- Email validation
- Password minimum length
- Skills requirement
- Loading states
- Error handling

## Testing the Flow

1. **Start Backend**
   ```bash
   cd linkora/backend
   npm run dev
   ```

2. **Start Frontend**
   ```bash
   cd linkora/frontend
   npm run dev
   ```

3. **Test User Journey**
   - Visit http://localhost:5173
   - Click "Start Connecting"
   - Sign up with email/password
   - Complete profile setup
   - Access dashboard

## Environment Variables Required

Make sure both Supabase credentials are set:
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anon/public key

Get these from:
Supabase Dashboard → Project Settings → API

## Common Issues & Solutions

### Issue: "Cannot read properties of undefined"
**Solution**: Make sure backend is running and .env variables are set

### Issue: "Invalid token"
**Solution**: Clear localStorage and login again

### Issue: "Profile not found"
**Solution**: Complete profile setup first

### Issue: Infinite redirect loop
**Solution**: Check AuthContext is properly fetching profile

## Next Steps

After basic flow is working:
1. Build Feed page
2. Build Collaborators matching page
3. Build Events page
4. Build Communities page
5. Build Profile view/edit page
6. Add real-time features

## Architecture Highlights

✅ Clean separation of concerns
✅ Context API for global state
✅ Protected routes with proper checks
✅ Centralized API service
✅ Form validation and error handling
✅ Loading states
✅ Responsive design
✅ Clean UI/UX
