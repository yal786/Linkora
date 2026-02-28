# Git Commands to Push to Repository

## 🚀 Push to GitHub: https://github.com/yal786/Linkora.git

### Step 1: Navigate to Project
```bash
cd linkora
```

### Step 2: Initialize Git (if not already done)
```bash
git init
```

### Step 3: Add Remote Repository
```bash
git remote add origin https://github.com/yal786/Linkora.git
```

### Step 4: Check What Will Be Committed
```bash
git status
```

You should see:
- ✅ All source code files (backend/, frontend/)
- ✅ SQL migration scripts (*.sql)
- ✅ Essential documentation (README.md, SETUP_INSTRUCTIONS.md, etc.)
- ✅ Configuration files (package.json, .env.example)
- ❌ NOT: node_modules/, .env files, temporary .md files

### Step 5: Add All Files
```bash
git add .
```

### Step 6: Commit
```bash
git commit -m "Initial commit: Complete Linkora platform with intelligence features"
```

### Step 7: Push to GitHub
```bash
# If repository is empty
git push -u origin main

# If repository already has content, pull first
git pull origin main --allow-unrelated-histories
git push -u origin main

# If you want to completely replace remote content (use with caution!)
git push -u origin main --force
```

---

## 📋 What Gets Pushed to GitHub

### ✅ Included Files
- All source code (backend/ and frontend/)
- SQL migration scripts:
  - CREATE_TABLES.sql
  - INTELLIGENCE_UPGRADE.sql
  - ADD_COMMUNITY_CHAT.sql
  - ADD_POST_IMAGE_COLUMNS.sql
  - FIX_ALL_TABLES.sql
  - COMPLETE_DATABASE_FIX.sql
- Essential documentation:
  - README.md
  - SETUP_INSTRUCTIONS.md
  - GIT_COMMANDS.md
  - DEPLOYMENT_CHECKLIST.md
  - backend/SETUP_GUIDE.md
  - backend/API_DOCUMENTATION.md
  - frontend/FRONTEND_GUIDE.md
- Configuration files:
  - package.json files
  - .env.example files
  - .gitignore files
  - vite.config.js

### ❌ Excluded Files (via .gitignore)
- node_modules/ directories
- .env files (secrets)
- Build outputs (dist/, build/)
- Log files (*.log)
- OS files (.DS_Store, Thumbs.db)
- IDE files (.vscode/, .idea/)
- Temporary documentation files:
  - *_COMPLETE.md
  - *_FIXED.md
  - FIX_*.md (except SQL files)
  - ERROR_*.md
  - DO_THIS_*.md
  - START_HERE.md
  - TEST_*.md
  - And many more temporary files

---

## 🔄 Future Updates

After initial push, for future updates:

```bash
# Check what changed
git status

# Add changed files
git add .

# Or add specific files
git add path/to/file.js

# Commit with descriptive message
git commit -m "Add feature: description of changes"

# Push to GitHub
git push
```

---

## 🌿 Working with Branches

```bash
# Create a new branch for a feature
git checkout -b feature/new-feature

# Make changes and commit
git add .
git commit -m "Add new feature"

# Push branch to GitHub
git push -u origin feature/new-feature

# Switch back to main
git checkout main

# Merge feature branch
git merge feature/new-feature

# Push merged changes
git push
```

---

## 🛠️ Useful Git Commands

```bash
# Check status
git status

# See what changed
git diff

# View commit history
git log

# View commit history (compact)
git log --oneline

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes)
git reset --hard HEAD~1

# Remove file from git (keep locally)
git rm --cached filename

# Update .gitignore and apply
git rm -r --cached .
git add .
git commit -m "Update .gitignore"
```

---

## ⚠️ Important Notes

1. **Never commit .env files** - They contain secrets
2. **Always use .env.example** - Template for others to use
3. **Check git status before committing** - Verify what's being committed
4. **Write descriptive commit messages** - Help others understand changes
5. **Pull before push** - Avoid conflicts with remote changes

---

## 🎯 Verification

After pushing, verify on GitHub:
1. Go to https://github.com/yal786/Linkora
2. Check that all source code is present
3. Verify README.md displays correctly
4. Ensure no .env files or node_modules are visible
5. Check that SQL scripts are included

---

## 🆘 Troubleshooting

### Error: "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/yal786/Linkora.git
```

### Error: "failed to push some refs"
```bash
# Pull first, then push
git pull origin main --allow-unrelated-histories
git push -u origin main
```

### Error: "Permission denied"
- Check GitHub authentication
- Use personal access token if needed
- Or use SSH key

### Want to start fresh?
```bash
# Remove git history
rm -rf .git

# Start over
git init
git remote add origin https://github.com/yal786/Linkora.git
git add .
git commit -m "Initial commit"
git push -u origin main --force
```

---

## ✅ Success!

Once pushed successfully, your repository will be live at:
**https://github.com/yal786/Linkora**

Others can clone it with:
```bash
git clone https://github.com/yal786/Linkora.git
```

Then follow SETUP_INSTRUCTIONS.md to get started!
