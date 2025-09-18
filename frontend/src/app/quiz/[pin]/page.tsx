'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import socketService from '@/lib/socket'

export default function QuizPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const pin = params.pin as string
  const participantName = searchParams.get('participant')

  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'error'>('connecting')
  const [quizStarted, setQuizStarted] = useState(false)
  const [participants, setParticipants] = useState<any[]>([])
  const [currentQuestion, setCurrentQuestion] = useState<any>(null)
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [hasAnswered, setHasAnswered] = useState(false)
  const [timeLeft, setTimeLeft] = useState(0)
  const [answerResult, setAnswerResult] = useState<any>(null)
  const [myScore, setMyScore] = useState(0)
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [quizEnded, setQuizEnded] = useState(false)
  const [finalResults, setFinalResults] = useState<any>(null)

  useEffect(() => {
    const initializeSocket = async () => {
      try {
        await socketService.connect()
        setConnectionStatus('connected')

        socketService.onParticipantJoined((data) => {
          setParticipants(prev => [...prev, data.participant])
        })

        socketService.onQuizStarted(() => {
          setQuizStarted(true)
        })

        socketService.onNewQuestion((data) => {
          console.log('📝 New question received:', data)
          setCurrentQuestion(data)
          setTimeLeft(data.timeLimit || 30)
          setHasAnswered(false)
          setSelectedAnswer('')
          setAnswerResult(null) // Reset answer result for new question
        })

        const socket = socketService.getSocket()
        if (socket) {
          socket.on('answer-submitted', (data) => {
            console.log('✅ Answer result:', data)
            setHasAnswered(true)
            setAnswerResult(data)
          })
          
          socket.on('leaderboard-update', (data) => {
            console.log('🏆 Leaderboard update:', data)
            setLeaderboard(data.leaderboard)
            
            // Update my score from leaderboard
            const myEntry = data.leaderboard.find((entry: any) => entry.id === socket.id)
            if (myEntry) {
              setMyScore(myEntry.score)
            }
          })
          
          socket.on('quiz-ended', (data) => {
            console.log('🏁 Quiz ended:', data)
            setQuizEnded(true)
            setFinalResults(data)
            setLeaderboard(data.finalLeaderboard)
          })
        }

      } catch (error) {
        console.error('Connection failed:', error)
        setConnectionStatus('error')
      }
    }

    initializeSocket()
  }, [])

  useEffect(() => {
    if (timeLeft > 0 && currentQuestion && !hasAnswered) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [timeLeft, currentQuestion, hasAnswered])

  const submitAnswer = () => {
    if (selectedAnswer && !hasAnswered) {
      const timeElapsed = (currentQuestion?.timeLimit || 30) - timeLeft
      socketService.submitAnswer(pin, selectedAnswer, timeElapsed * 1000)
    }
  }

  if (connectionStatus === 'connecting') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-bold text-gray-800">Connecting to Quiz {pin}</h2>
        </div>
      </div>
    )
  }

  if (connectionStatus === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4 text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Connection Failed</h2>
          <p className="text-gray-600 mb-4">Could not join quiz {pin}. The quiz may not exist or may have ended.</p>
          <button 
            onClick={() => window.location.href = '/join'}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg"
          >
            Try Another PIN
          </button>
        </div>
      </div>
    )
  }

  // Show final results if quiz ended
  if (quizEnded && finalResults) {
    const myPosition = finalResults.finalLeaderboard.findIndex((entry: any) => entry.id === socketService.getSocket()?.id) + 1
    const myEntry = finalResults.finalLeaderboard.find((entry: any) => entry.id === socketService.getSocket()?.id)
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-4xl w-full mx-4">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🏆</div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Quiz Completed!</h1>
            <p className="text-gray-600">Final Results</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Your Result */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Result</h2>
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">#{myPosition}</div>
                <p className="text-lg text-gray-700 mb-2">{participantName}</p>
                <p className="text-2xl font-bold text-green-600">{myEntry?.score || 0} points</p>
                <p className="text-sm text-gray-500 mt-2">
                  Out of {finalResults.finalLeaderboard.length} participants
                </p>
              </div>
            </div>

            {/* Leaderboard */}
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Leaderboard</h2>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {finalResults.finalLeaderboard.map((entry: any, index: number) => (
                  <div 
                    key={entry.id} 
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      entry.id === socketService.getSocket()?.id 
                        ? 'bg-blue-100 border-2 border-blue-300' 
                        : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3 ${
                        index === 0 ? 'bg-yellow-400 text-yellow-900' :
                        index === 1 ? 'bg-gray-300 text-gray-700' :
                        index === 2 ? 'bg-amber-600 text-white' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {index + 1}
                      </span>
                      <span className="font-medium text-gray-800">{entry.name}</span>
                      {entry.id === socketService.getSocket()?.id && (
                        <span className="ml-2 text-xs bg-blue-500 text-white px-2 py-1 rounded">You</span>
                      )}
                    </div>
                    <span className="font-bold text-green-600">{entry.score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <button 
              onClick={() => window.location.href = '/'}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-lg transition duration-200 mr-4"
            >
              Play Again
            </button>
            <button 
              onClick={() => window.location.href = '/dashboard'}
              className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-8 rounded-lg transition duration-200"
            >
              Create Quiz
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Show question if available
  if (currentQuestion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500 to-blue-600 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-2xl w-full mx-4">
          <div className="text-center mb-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-medium text-gray-600">Question {currentQuestion.questionNumber || 1}</span>
              {/* Enhanced countdown with color animation */}
              <div className={`rounded-full w-16 h-16 flex items-center justify-center transition-all duration-500 ${
                timeLeft > 15 ? 'bg-green-100 border-4 border-green-400' :
                timeLeft > 10 ? 'bg-yellow-100 border-4 border-yellow-400 animate-pulse' :
                timeLeft > 5 ? 'bg-orange-100 border-4 border-orange-400 animate-pulse' :
                'bg-red-100 border-4 border-red-400 animate-bounce'
              }`}>
                <span className={`text-2xl font-bold ${
                  timeLeft > 15 ? 'text-green-600' :
                  timeLeft > 10 ? 'text-yellow-600' :
                  timeLeft > 5 ? 'text-orange-600' :
                  'text-red-600'
                }`}>{timeLeft}s</span>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">{currentQuestion.title}</h2>
          </div>

          {hasAnswered ? (
            <div className="text-center">
              <div className={`text-6xl mb-4 animate-bounce ${
                answerResult?.isCorrect ? 'text-green-600' : 'text-red-600'
              }`}>
                {answerResult?.isCorrect ? '🎉' : '😞'}
              </div>
              <h3 className={`text-xl font-bold mb-2 ${
                answerResult?.isCorrect ? 'text-green-800' : 'text-red-800'
              }`}>
                {answerResult?.isCorrect ? 'Excellent!' : 'Better luck next time!'}
              </h3>
              {answerResult?.isCorrect && (
                <p className="text-green-600 font-medium mb-2">
                  +{answerResult.pointsEarned} points!
                </p>
              )}
              {!answerResult?.isCorrect && (
                <p className="text-gray-600 mb-2">
                  Correct answer: {answerResult?.correctAnswer}
                </p>
              )}
              <p className="text-gray-600 mb-4">Your score: {myScore}</p>
              
              {/* Show current ranking after answer */}
              {leaderboard && leaderboard.length > 0 && (
                <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-2 border-blue-200">
                  <p className="text-sm font-bold mb-3 text-blue-800">📊 Current Rankings</p>
                  <div className="space-y-2">
                    {leaderboard.slice(0, 5).map((entry: any, index: number) => {
                      const isMe = entry.id === socketService.getSocket()?.id
                      const medals = ['🥇', '🥈', '🥉']
                      return (
                        <div key={entry.id} className={`flex justify-between items-center text-sm p-3 rounded-lg transition-all duration-300 ${
                          isMe ? 'bg-gradient-to-r from-yellow-200 to-yellow-300 font-bold border-2 border-yellow-400 transform scale-105' : 'bg-white bg-opacity-50'
                        }`}>
                          <span className="flex items-center">
                            <span className="mr-2">
                              {index < 3 ? medals[index] : `${index + 1}.`}
                            </span>
                            {entry.name} {isMe ? '(You!)' : ''}
                          </span>
                          <span className={`font-bold ${
                            isMe ? 'text-yellow-800' : 'text-blue-600'
                          }`}>{entry.score} pts</span>
                        </div>
                      )
                    })}
                    {leaderboard.length > 5 && (
                      <p className="text-xs text-gray-600 mt-2 text-center">... and {leaderboard.length - 5} more players</p>
                    )}
                  </div>
                </div>
              )}
              
              <p className="text-sm text-gray-500 mt-4">Waiting for next question...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Colorful answer options */}
              {currentQuestion.options?.map((option: string, index: number) => {
                const colors = [
                  'from-red-400 to-red-600 hover:from-red-500 hover:to-red-700 border-red-300 shadow-red-200',
                  'from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700 border-blue-300 shadow-blue-200', 
                  'from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 border-yellow-300 shadow-yellow-200',
                  'from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 border-green-300 shadow-green-200'
                ]
                const selectedColor = selectedAnswer === option 
                  ? 'from-purple-500 to-purple-700 ring-4 ring-purple-300 transform scale-105 shadow-2xl' 
                  : colors[index % colors.length]
                
                return (
                  <button
                    key={index}
                    onClick={() => setSelectedAnswer(option)}
                    className={`w-full p-5 text-left rounded-xl border-2 transition-all duration-300 transform hover:scale-102 shadow-lg bg-gradient-to-r text-white font-bold text-lg ${
                      selectedColor
                    }`}
                  >
                    <div className="flex items-center">
                      <span className="bg-white bg-opacity-20 rounded-full w-10 h-10 flex items-center justify-center mr-4 text-sm font-bold backdrop-blur-sm">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="flex-1">{option}</span>
                      {selectedAnswer === option && (
                        <span className="ml-2 text-2xl animate-pulse">✓</span>
                      )}
                    </div>
                  </button>
                )
              })}

              <button
                onClick={submitAnswer}
                disabled={!selectedAnswer || timeLeft === 0}
                className={`w-full font-bold py-4 px-6 rounded-xl transition-all duration-200 shadow-lg transform text-lg mt-6 ${
                  selectedAnswer && timeLeft > 0
                    ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white hover:scale-105 animate-pulse'
                    : 'bg-gray-400 text-gray-200 cursor-not-allowed'
                }`}
              >
                {!selectedAnswer ? 'Select an Answer' : 
                 timeLeft === 0 ? 'Time\'s Up!' :
                 `Submit: ${selectedAnswer.length > 25 ? selectedAnswer.substring(0, 25) + '...' : selectedAnswer}`}
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Quiz {pin}</h1>
        <p className="text-gray-600 mb-6">Welcome, {participantName}!</p>
        
        {quizStarted ? (
          <div>
            <div className="text-green-500 text-4xl mb-4">🚀</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Quiz Started!</h3>
            <p className="text-gray-600 mb-4">Waiting for first question...</p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-600">
                The host will show questions one by one.
                <br />Stay on this page and wait for questions to appear!
              </p>
              <div className="text-xs text-gray-400 mt-2">
                Debug: currentQuestion = {currentQuestion ? 'YES' : 'NO'}
                <br />Question title: {currentQuestion?.title || 'None'}
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="text-yellow-500 text-4xl mb-4 animate-bounce">⏳</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Waiting for Quiz to Start</h3>
            <p className="text-gray-600 mb-4">The host will start the quiz shortly</p>
            
            {/* Participants Full Screen Bubble Display */}
            <div className="bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg p-6 mb-4 relative overflow-hidden min-h-48">
              <h4 className="font-medium text-white mb-4 text-lg">Players Joined ({participants.length})</h4>
              
              {participants.length > 0 ? (
                <div className="relative h-32">
                  {participants.slice(0, 12).map((participant, index) => {
                    const bubbleColors = [
                      'bg-pink-400', 'bg-blue-400', 'bg-green-400', 'bg-yellow-400',
                      'bg-purple-400', 'bg-indigo-400', 'bg-red-400', 'bg-teal-400',
                      'bg-orange-400', 'bg-cyan-400', 'bg-lime-400', 'bg-rose-400'
                    ]
                    
                    const colorIndex = index % bubbleColors.length
                    const randomTop = Math.floor(Math.random() * 60) + 10
                    const randomLeft = (index * 8) % 85 + 5
                    const animationDelay = index * 0.2
                    
                    // Varied bubble sizes for more visual interest
                    const bubbleSizes = ['w-12 h-12', 'w-10 h-10', 'w-14 h-14']
                    const bubbleSize = bubbleSizes[index % bubbleSizes.length]
                    
                    return (
                      <div
                        key={participant.id}
                        className={`absolute ${bubbleColors[colorIndex]} ${bubbleSize} rounded-full flex items-center justify-center shadow-lg transform transition-all duration-500 animate-float cursor-pointer hover:scale-110 border-2 border-white border-opacity-30`}
                        style={{
                          top: `${randomTop}%`,
                          left: `${randomLeft}%`,
                          animationDelay: `${animationDelay}s`,
                          animationDuration: `${2 + Math.random()}s`
                        }}
                        title={participant.name}
                      >
                        <span className="text-white font-bold text-xs break-words text-center px-1">
                          {participant.name.length > 6 ? 
                            participant.name.substring(0, 6) + '...' : 
                            participant.name
                          }
                        </span>
                      </div>
                    )
                  })}
                  
                  {participants.length > 12 && (
                    <div className="absolute bottom-2 right-2 bg-white bg-opacity-20 rounded-full px-3 py-1">
                      <span className="text-white text-xs font-bold">+{participants.length - 12}</span>
                    </div>
                  )}
                  
                  {/* Background decorations */}
                  <div className="absolute top-2 right-2 text-white opacity-40 animate-pulse">
                    ✨
                  </div>
                  <div className="absolute bottom-2 left-2 text-white opacity-30 animate-bounce">
                    🎉
                  </div>
                </div>
              ) : (
                <div className="text-center text-white opacity-80 py-4">
                  <div className="text-4xl mb-3 animate-bounce">🫧</div>
                  <p className="text-base font-medium">You're the first to join!</p>
                </div>
              )}
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-2">
                {participants.length > 0 
                  ? `${participants.length} player${participants.length > 1 ? 's' : ''} ready to play!` 
                  : 'Waiting for more players to join...'
                }
              </div>
              <div className="text-xs text-gray-500 mt-2">
                Connection: {connectionStatus === 'connected' ? '✅ Connected' : '❌ Disconnected'}
                <br />Quiz Status: {quizStarted ? '✅ Started' : '⏳ Waiting'}
                <br />PIN: <span className="font-mono font-bold">{pin}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}