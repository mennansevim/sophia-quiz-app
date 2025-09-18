'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import socketService from '@/lib/socket'

interface Quiz {
  id: string
  title: string
  questions: any[]
  createdAt: string
}

export default function HostPage() {
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null)
  const [availableQuizzes, setAvailableQuizzes] = useState<Quiz[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    // Load available quizzes from localStorage
    const savedQuizzes = JSON.parse(localStorage.getItem('userQuizzes') || '[]')
    setAvailableQuizzes(savedQuizzes)
  }, [])

  const generatePIN = () => {
    return Math.floor(100000 + Math.random() * 900000).toString()
  }

  const handleStartQuizSession = async () => {
    if (!selectedQuiz) {
      setError('Please select a quiz to host')
      return
    }

    setIsCreating(true)
    setError('')
    
    try {
      const pin = generatePIN()
      const hostId = 'temp-host-id' // In real app, this would come from authentication
      
      console.log('Creating quiz session with PIN:', pin, 'Quiz:', selectedQuiz.title)
      
      // Create quiz session via Socket.IO
      const result = await socketService.createSession(pin, selectedQuiz.id, hostId)
      console.log('Session created:', result)
      
      // Store session info with full quiz data
      localStorage.setItem('hostSession', JSON.stringify({
        pin,
        quizTitle: selectedQuiz.title,
        quizId: selectedQuiz.id,
        hostId,
        quiz: selectedQuiz, // Store complete quiz data
        createdAt: new Date().toISOString()
      }))
      
      // Redirect to host dashboard
      router.push(`/host/${pin}`)
      
    } catch (error: any) {
      console.error('Error creating quiz session:', error)
      setError('Failed to create quiz session. Please try again.')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
        <div className="text-center">
          <Link 
            href="/"
            className="inline-block mb-6 text-gray-600 hover:text-gray-800 transition duration-200"
          >
            ← Back to Home
          </Link>
          
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Host Quiz
          </h1>
          <p className="text-gray-600 mb-8">
            Select a quiz to start a live session
          </p>

          {availableQuizzes.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-400 text-6xl mb-4">📝</div>
              <h3 className="text-lg font-medium text-gray-600 mb-2">No quizzes available</h3>
              <p className="text-gray-500 mb-6">Create your first quiz to start hosting!</p>
              <Link
                href="/create"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
              >
                Create Your First Quiz
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  <p className="text-sm">{error}</p>
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Select Quiz to Host
                </label>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {availableQuizzes.map((quiz) => (
                    <button
                      key={quiz.id}
                      onClick={() => setSelectedQuiz(quiz)}
                      className={`w-full p-4 text-left rounded-lg border-2 transition duration-200 ${
                        selectedQuiz?.id === quiz.id
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-medium text-gray-800">{quiz.title}</div>
                      <div className="text-sm text-gray-600 mt-1">
                        {quiz.questions.length} questions • Created {new Date(quiz.createdAt).toLocaleDateString()}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleStartQuizSession}
                disabled={isCreating || !selectedQuiz}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
              >
                {isCreating ? 'Starting Session...' : `Start Quiz Session${selectedQuiz ? `: ${selectedQuiz.title}` : ''}`}
              </button>
              
              <div className="text-center">
                <Link
                  href="/create"
                  className="text-purple-600 hover:text-purple-800 text-sm transition duration-200"
                >
                  + Create New Quiz
                </Link>
              </div>
            </div>
          )}

          <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-medium text-gray-700 mb-2">How it works:</h3>
            <ul className="text-xs text-gray-600 space-y-1">
              <li>• Select a quiz you've created</li>
              <li>• Get a unique PIN for participants</li>
              <li>• Control question timing and flow</li>
              <li>• View live leaderboard updates</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}