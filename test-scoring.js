// Test scoring calculation logic
function calculateScore(isCorrect, timeElapsed, maxPoints = 1000, timeLimit = 30) {
  if (!isCorrect) return 0;
  
  const timeBonus = Math.max(0, (timeLimit * 1000 - timeElapsed) / (timeLimit * 1000));
  const pointsEarned = Math.round(maxPoints * (0.5 + 0.5 * timeBonus));
  
  return pointsEarned;
}

// Test cases
console.log('🧪 Testing scoring calculation:');
console.log('✅ Correct answer, instant (0ms):', calculateScore(true, 0, 1000, 30)); // Should be ~1000
console.log('✅ Correct answer, fast (5s):', calculateScore(true, 5000, 1000, 30)); // Should be ~750
console.log('✅ Correct answer, slow (25s):', calculateScore(true, 25000, 1000, 30)); // Should be ~500
console.log('✅ Correct answer, last second (30s):', calculateScore(true, 30000, 1000, 30)); // Should be 500
console.log('❌ Wrong answer:', calculateScore(false, 0, 1000, 30)); // Should be 0