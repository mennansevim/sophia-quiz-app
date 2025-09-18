'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import socketService from '@/lib/socket'

interface Participant {
  id: string
  name: string
  score: number
}

export default function HostDashboard() {
  const params = useParams()
  const pin = params.pin as string

  const [participants, setParticipants] = useState<Participant[]>([])
  const [quizStarted, setQuizStarted] = useState(false)
  const [sessionInfo, setSessionInfo] = useState<any>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [showingQuestion, setShowingQuestion] = useState(false)
  const [questionTimer, setQuestionTimer] = useState(0)
  const [answers, setAnswers] = useState<any[]>([])

  useEffect(() => {
    // Load session info from localStorage
    const storedSession = localStorage.getItem('hostSession')
    if (storedSession) {
      setSessionInfo(JSON.parse(storedSession))
    }

    const initializeSocket = async () => {
      try {
        await socketService.connect()

        // Listen for participants joining
        socketService.onParticipantJoined((data) => {
          console.log('Participant joined:', data)
          setParticipants(prev => {
            const existing = prev.find(p => p.id === data.participant.id)
            if (existing) return prev
            return [...prev, data.participant]
          })
        })

        // Listen for answer submissions
        const socket = socketService.getSocket()
        if (socket) {
          socket.on('answer-received', (data) => {
            console.log('✅ Answer received:', data)
            setAnswers(prev => [...prev, data])
            
            // Update participant score in real-time
            setParticipants(prev => prev.map(p => 
              p.id === data.participantId 
                ? { ...p, score: data.newScore }
                : p
            ))
          })
        }

      } catch (error) {
        console.error('Failed to connect:', error)
      }
    }

    initializeSocket()
  }, [pin])

  const startQuiz = () => {
    const socket = socketService.getSocket()
    if (socket) {
      socket.emit('host-start-quiz', { pin })
      setQuizStarted(true)
    }
  }

  const showNextQuestion = () => {
    if (!sessionInfo?.quiz?.questions || currentQuestionIndex >= sessionInfo.quiz.questions.length) {
      console.log('❌ No more questions available')
      return
    }

    const question = sessionInfo.quiz.questions[currentQuestionIndex]
    console.log('📝 Sending question:', question)
    
    const socket = socketService.getSocket()
    
    if (socket) {
      // Send question to all participants
      const questionData = {
        ...question,
        questionNumber: currentQuestionIndex + 1,
        timeLimit: question.timeLimit || 30
      }
      
      console.log('📡 Broadcasting question data:', questionData)
      
      socket.emit('host-next-question', {
        pin,
        question: questionData
      })
      
      setShowingQuestion(true)
      setQuestionTimer(question.timeLimit || 30)
      setAnswers([])
    } else {
      console.log('❌ Socket not available')
    }
  }

  const nextQuestion = () => {
    setCurrentQuestionIndex(prev => prev + 1)
    setShowingQuestion(false)
    setQuestionTimer(0)
  }

  const endQuiz = () => {
    const socket = socketService.getSocket()
    if (socket) {
      socket.emit('host-end-quiz', { pin })
    }
    setQuizStarted(false)
    setShowingQuestion(false)
  }

  // Timer countdown
  useEffect(() => {
    if (questionTimer > 0 && showingQuestion) {
      const timer = setTimeout(() => setQuestionTimer(questionTimer - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [questionTimer, showingQuestion])

  const currentQuestion = sessionInfo?.quiz?.questions?.[currentQuestionIndex]
  const isLastQuestion = currentQuestionIndex >= (sessionInfo?.quiz?.questions?.length || 0) - 1

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Quiz Session</h1>
              <p className="text-gray-600">PIN: <span className="font-mono text-2xl font-bold text-blue-600">{pin}</span></p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Share this PIN with participants</p>
              <p className="text-lg font-medium">{sessionInfo?.quizTitle || 'Quiz Session'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Participants Panel */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Participants ({participants.length})
            </h2>
            
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {participants.length > 0 ? (
                participants.map((participant) => (
                  <div key={participant.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium">{participant.name}</span>
                    <span className="text-sm text-gray-600">Score: {participant.score}</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">👥</div>
                  <p>Waiting for participants to join...</p>
                  <p className="text-sm mt-2">Share PIN <strong>{pin}</strong> with participants</p>
                </div>
              )}
            </div>
          </div>

          {/* Controls Panel */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Quiz Controls</h2>
            
            {!quizStarted ? (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-800 mb-2">Ready to Start?</h3>
                  <p className="text-sm text-blue-600 mb-4">
                    {participants.length > 0 
                      ? `${participants.length} participant(s) have joined.`
                      : 'Waiting for participants to join...'
                    }
                  </p>
                  <button
                    onClick={startQuiz}
                    disabled={participants.length === 0 || !sessionInfo?.quiz?.questions?.length}
                    className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition duration-200"
                  >
                    Start Quiz
                  </button>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-700 mb-2">Quiz Info</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• PIN: <strong>{pin}</strong></li>
                    <li>• Questions: {sessionInfo?.quiz?.questions?.length || 0}</li>
                    <li>• Ready to start when participants join</li>
                  </ul>
                </div>
              </div>
            ) : showingQuestion ? (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium text-green-800">
                      Question {currentQuestionIndex + 1} of {sessionInfo?.quiz?.questions?.length}
                    </h3>
                    <span className="text-2xl font-bold text-green-600">{questionTimer}s</span>
                  </div>
                  <p className="text-sm text-green-600 mb-3">{currentQuestion?.title}</p>
                  
                  <div className="space-y-1 mb-4">
                    {currentQuestion?.options?.map((option: string, index: number) => (
                      <div key={index} className="text-sm text-gray-600">
                        {String.fromCharCode(65 + index)}. {option}
                      </div>
                    ))}
                  </div>
                  
                  <div className="text-sm text-green-600 mb-4">
                    Answers received: {answers.length} / {participants.length}
                    {answers.length > 0 && (
                      <div className="mt-2">
                        ✅ Correct: {answers.filter(a => a.isCorrect).length} | 
                        ❌ Wrong: {answers.filter(a => !a.isCorrect).length}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={isLastQuestion ? endQuiz : nextQuestion}
                    className={`flex-1 ${isLastQuestion ? 'bg-purple-600 hover:bg-purple-700' : 'bg-blue-600 hover:bg-blue-700'} text-white font-bold py-2 px-4 rounded-lg transition duration-200`}
                  >
                    {isLastQuestion ? '🏁 Finish Quiz' : 'Next Question'}
                  </button>
                  <button
                    onClick={endQuiz}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition duration-200"
                  >
                    End Quiz
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h3 className="font-medium text-yellow-800 mb-2">Quiz Started - Ready for Questions!</h3>
                  <p className="text-sm text-yellow-600 mb-4">
                    Question {currentQuestionIndex + 1} of {sessionInfo?.quiz?.questions?.length}
                    <br />Click the button below to show this question to participants.
                  </p>
                  <button
                    onClick={showNextQuestion}
                    disabled={!currentQuestion}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition duration-200 text-lg"
                  >
                    📝 Show Question {currentQuestionIndex + 1}
                  </button>
                  {currentQuestion && (
                    <div className="mt-4 p-3 bg-gray-50 rounded">
                      <p className="text-sm font-medium text-gray-700">Next Question Preview:</p>
                      <p className="text-sm text-gray-600">{currentQuestion.title}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}