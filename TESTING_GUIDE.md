# 🧪 Testing Guide - Linkora Platform

## Quick Start Testing

### 1. Start the Backend
```bash
cd linkora/backend
npm run dev
```
✅ Should see: "Server running on port 5000"

### 2. Start the Frontend
```bash
cd linkora/frontend
npm run dev
```
✅ Should see: "Local: http://localhost:5174"

---

## 🔍 Feature Testing Checklist

### Phase 1-6 (Already Tested)
- ✅ Authentication (Login/Signup)
- ✅ Profile Setup
- ✅ Feed (Global & For You)
- ✅ Posts & Comments
- ✅ Follow System
- ✅ Communities
- ✅ Events
- ✅ Feedback System

### Phase 7: Collaborators (NEW)

#### Test Steps:
1. Navigate to **🤝 Collaborators** from navbar
2. Wait for matches to load
3. Verify you see:
   - User cards with avatars
   - Compatibility percentage (colored badges)
   - User info (name, designation, department)
   - Reputation score
   - Skills list (top 5)
   - Follow button

#### Expected Behavior:
- Cards should display in grid layout
- Compatibility % should be color-coded:
  - Green (80%+)
  - Blue (60-79%)
  - Orange (40-59%)
  - Red (<40%)
- Follow button should toggle to "Following" when clicked
- Mobile responsive (single column on mobile)

#### Test Cases:
```
✅ Load matches successfully
✅ Display compatibility scores
✅ Show user skills
✅ Follow/Unfollow works
✅ Mobile responsive layout
✅ No console errors
```

---

### Phase 8: Settings (NEW)

#### Test Steps:

**Profile Tab:**
1. Navigate to Settings (User menu → Settings)
2. Click **👤 Profile** tab
3. Update your name, bio, designation
4. Add LinkedIn/Instagram links
5. Click "Update Profile"
6. Verify success message appears

**Password Tab:**
1. Click **🔒 Password** tab
2. Enter new password (min 6 characters)
3. Confirm password
4. Click "Change Password"
5. Verify success message

**Privacy Tab:**
1. Click **🛡️ Privacy** tab
2. Change profile visibility dropdown
3. Toggle "Show Email" switch
4. Note: Display only (not fully functional yet)

**Danger Zone:**
1. Click **⚠️ Danger Zone** tab
2. Click "Delete Account"
3. Verify double confirmation prompts
4. Cancel to avoid deletion

#### Expected Behavior:
- Tabs switch smoothly
- Forms validate input
- Success/error messages display
- Password requires 6+ characters
- Delete account has double confirmation
- Mobile responsive tabs

#### Test Cases:
```
✅ Profile update works
✅ Password change works
✅ Privacy toggles work
✅ Delete account prompts correctly
✅ Form validation works
✅ Success/error messages display
✅ Mobile responsive
✅ No console errors
```

---

### Phase 9: Feed Ranking (ENHANCED)

#### Test Steps:
1. Go to **📰 Feed**
2. Switch to **For You** tab
3. Create a new post
4. Verify it appears at the top (recency boost)
5. Check that followed users' posts rank higher
6. Verify posts from same department appear prominently

#### Expected Behavior:
- Recent posts appear higher in feed
- Followed users' posts prioritized
- Same department posts boosted
- Shared skills increase ranking
- Smooth sorting without delays

#### Test Cases:
```
✅ Recent posts appear first
✅ Following boost works (+3 score)
✅ Department match works (+2 score)
✅ Shared skills boost works (+2 score)
✅ Recency formula applied correctly
✅ Feed updates in real-time
✅ No console errors
```

---

## 🎯 Complete User Journey Test

### New User Flow:
1. **Landing Page** → Click "Start Connecting"
2. **Sign Up** → Create account with email/password
3. **Profile Setup** → Fill all required fields + skills
4. **Dashboard** → See welcome message and navigation cards
5. **Feed** → Create first post
6. **Collaborators** → View suggested matches
7. **Follow** → Follow 2-3 users from matches
8. **Communities** → Join a community
9. **Events** → Create or apply to an event
10. **Feedback** → Give feedback to a followed user
11. **Settings** → Update profile information
12. **Logout** → Return to landing page

### Expected Result:
✅ Smooth flow with no errors
✅ All features accessible
✅ Data persists across sessions
✅ Mobile responsive throughout

---

## 🐛 Common Issues & Solutions

### Issue: "Failed to fetch"
**Solution**: 
- Check backend is running on port 5000
- Check frontend .env has correct API URL
- Verify Supabase credentials

### Issue: "No matches found"
**Solution**:
- Add more skills to your profile
- Ensure other users exist in database
- Check backend logs for errors

### Issue: Settings not saving
**Solution**:
- Check network tab for API errors
- Verify authentication token is valid
- Check backend profile controller

### Issue: Feed not loading
**Solution**:
- Verify posts exist in database
- Check backend feed service
- Clear browser cache

---

## 📊 Performance Checks

### Load Times (Expected):
- Landing page: < 1s
- Dashboard: < 2s
- Feed load: < 3s
- Matches load: < 3s
- Settings load: < 1s

### API Response Times:
- Auth: < 500ms
- Profile: < 300ms
- Posts: < 1s
- Matches: < 2s
- Feed: < 2s

---

## ✅ Final Verification

Before considering testing complete, verify:

```
✅ All pages load without errors
✅ Navigation works across all pages
✅ Mobile responsive on all screens
✅ Forms validate and submit correctly
✅ Real-time updates work (comments, follows)
✅ Authentication persists across refresh
✅ Logout works properly
✅ No console errors or warnings
✅ Database operations succeed
✅ API endpoints respond correctly
```

---

## 🎉 Testing Complete!

If all tests pass, your Linkora platform is ready for:
- User acceptance testing
- Beta release
- Production deployment
- Feature enhancements

**Happy Testing! 🚀**
