# Quiz Testing Guide

## Problem: Questions not showing for participants

This guide will help you test the quiz functionality step by step.

## Testing Steps:

### Step 1: Create a Quiz (if you haven't already)
1. Go to the app homepage
2. Click "My Quizzes"  
3. Click "Create New Quiz"
4. Enter a title like "Test Quiz"
5. Add at least 2-3 questions with 4 options each
6. Mark the correct answer for each question
7. Click "Save Quiz"

### Step 2: Start a Quiz Session (Host)
1. Go back to "My Quizzes" dashboard
2. Find your quiz and click "Start Session" 
3. You'll get a 6-digit PIN (like 123456)
4. You'll be taken to the host dashboard

### Step 3: Join as Participant
1. Open a new browser tab/window
2. Go to the same app URL
3. Click "Join a Quiz"
4. Enter the PIN from Step 2
5. Enter your name (like "Test Player")
6. Click "Join Quiz"
7. You should see a waiting room

### Step 4: Control the Quiz (Host)
**IMPORTANT**: The host must manually control each step:

1. **Start the Quiz**: Click "Start Quiz" button on host dashboard
2. **Show First Question**: Click "📝 Show Question 1" button
3. **Wait for Answers**: Participants will now see the question
4. **Next Question**: Click "Next Question" when ready
5. **Repeat**: Click "Show Question 2", etc.

## Expected Behavior:

- **Participant sees**: Question title, 4 options (A, B, C, D), countdown timer
- **Host sees**: Question being shown, answers received counter
- **After submit**: Participant sees checkmark, waits for next question

## Debugging Tips:

1. **Check Browser Console**: Press F12 and look for messages like:
   - "📝 Socket received new-question:"
   - "📝 New question received:"

2. **Check Backend Logs**: Should show:
   - "📊 Session created with PIN: XXXXXX"
   - "👤 [Name] joined session XXXXXX"
   - "🚀 Quiz started for session XXXXXX"
   - "❓ Question X sent to session XXXXXX"

3. **Common Issues**:
   - Host forgot to click "Start Quiz"
   - Host forgot to click "Show Question X"
   - Browser connection lost (refresh page)
   - Wrong PIN entered

## Quick Test with Sample Data:

If you want to test quickly:
1. Open `/setup-sample-data.html` in browser
2. Click "Add Sample Quiz"
3. Go to dashboard, start the sample quiz
4. Follow steps above

## Still Not Working?

If questions still don't appear:
1. Refresh both host and participant pages
2. Create a new quiz session
3. Check that both pages can connect to localhost:3001
4. Ensure no ad blockers are blocking WebSocket connections