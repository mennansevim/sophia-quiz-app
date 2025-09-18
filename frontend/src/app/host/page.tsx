'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import socketService from '@/lib/socket'

export default function HostPage() {
  const [quizTitle, setQuizTitle] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const generatePIN = () => {
    return Math.floor(100000 + Math.random() * 900000).toString()
  }

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)
    setError('')
    
    try {
      const pin = generatePIN()
      const quizId = 'temp-quiz-id' // In real app, this would come from quiz creation
      const hostId = 'temp-host-id' // In real app, this would come from authentication
      
      console.log('Creating quiz session with PIN:', pin)
      
      // Create quiz session via Socket.IO
      const result = await socketService.createSession(pin, quizId, hostId)
      console.log('Session created:', result)
      
      // Store session info
      localStorage.setItem('hostSession', JSON.stringify({
        pin,
        quizTitle,
        quizId,
        hostId,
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
            Create a new quiz session for participants to join
          </p>

          <form onSubmit={handleCreateQuiz} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                <p className="text-sm">{error}</p>
              </div>
            )}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Quiz Title
              </label>
              <input
                type="text"
                id="title"
                value={quizTitle}
                onChange={(e) => setQuizTitle(e.target.value)}
                placeholder="Enter quiz title"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                maxLength={50}
                required
              />
            </div>

            <button
              type="submit"
              disabled={isCreating || !quizTitle}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              {isCreating ? 'Creating...' : 'Create Quiz Session'}
            </button>
          </form>

          <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-medium text-gray-700 mb-2">What happens next?</h3>
            <ul className="text-xs text-gray-600 space-y-1">
              <li>• You'll get a unique PIN for your quiz</li>
              <li>• Share the PIN with participants</li>
              <li>• Control the quiz flow in real-time</li>
              <li>• View live leaderboard updates</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}