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

export default function DashboardPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const router = useRouter()

  useEffect(() => {
    // Load quizzes from localStorage
    const savedQuizzes = JSON.parse(localStorage.getItem('userQuizzes') || '[]')
    setQuizzes(savedQuizzes)
  }, [])

  const generatePIN = () => {
    return Math.floor(100000 + Math.random() * 900000).toString()
  }

  const startQuizSession = async (quiz: Quiz) => {
    try {
      const pin = generatePIN()
      const hostId = 'temp-host-id'
      
      console.log('Starting quiz session:', quiz.title, 'PIN:', pin)
      
      // Create session with the quiz data
      await socketService.createSession(pin, quiz.id, hostId)
      
      // Store session info with quiz data
      localStorage.setItem('hostSession', JSON.stringify({
        pin,
        quizTitle: quiz.title,
        quizId: quiz.id,
        hostId,
        quiz: quiz, // Store full quiz data
        createdAt: new Date().toISOString()
      }))
      
      // Redirect to host dashboard
      router.push(`/host/${pin}`)
      
    } catch (error) {
      console.error('Error starting quiz session:', error)
      alert('Failed to start quiz session. Please try again.')
    }
  }

  const deleteQuiz = (quizId: string) => {
    if (confirm('Are you sure you want to delete this quiz?')) {
      const updatedQuizzes = quizzes.filter(q => q.id !== quizId)
      setQuizzes(updatedQuizzes)
      localStorage.setItem('userQuizzes', JSON.stringify(updatedQuizzes))
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Quizzes</h1>
              <p className="text-gray-600">Manage your quiz collection</p>
            </div>
            <Link
              href="/"
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition duration-200"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Link
            href="/create"
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
          >
            + Create New Quiz
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <div key={quiz.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition duration-200">
              <h3 className="text-xl font-bold text-gray-800 mb-2">{quiz.title}</h3>
              <div className="text-sm text-gray-600 mb-4">
                <p>{quiz.questions?.length || 0} questions</p>
                <p>Created: {new Date(quiz.createdAt).toLocaleDateString()}</p>
              </div>
              
              <div className="flex space-x-2">
                <button 
                  onClick={() => startQuizSession(quiz)}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition duration-200"
                >
                  Start Session
                </button>
                <button 
                  onClick={() => deleteQuiz(quiz.id)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition duration-200"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
          
          {/* Empty state */}
          {quizzes.length === 0 && (
            <div className="col-span-full text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📝</div>
              <h3 className="text-xl font-medium text-gray-600 mb-2">No quizzes yet</h3>
              <p className="text-gray-500 mb-6">Create your first quiz to get started!</p>
              <Link
                href="/create"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
              >
                Create Your First Quiz
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}