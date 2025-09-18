'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import socketService from '@/lib/socket'

export default function JoinPage() {
  const [pin, setPin] = useState('')
  const [name, setName] = useState('')
  const [isJoining, setIsJoining] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsJoining(true)
    setError('')
    
    try {
      console.log('Attempting to join quiz with PIN:', pin, 'Name:', name)
      
      // Connect to socket and join quiz
      const result = await socketService.joinQuiz(pin, name)
      console.log('Successfully joined quiz:', result)
      
      // Store participant info in localStorage for the quiz session
      localStorage.setItem('participantInfo', JSON.stringify({
        pin,
        name,
        joinedAt: new Date().toISOString()
      }))
      
      // Redirect to waiting room or quiz page
      router.push(`/quiz/${pin}?participant=${encodeURIComponent(name)}`)
      
    } catch (error: any) {
      console.error('Error joining quiz:', error)
      setError(error.message || 'Failed to join quiz. Please check the PIN and try again.')
    } finally {
      setIsJoining(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500 to-blue-600 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
        <div className="text-center">
          <Link 
            href="/"
            className="inline-block mb-6 text-gray-600 hover:text-gray-800 transition duration-200"
          >
            ← Back to Home
          </Link>
          
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Join Quiz
          </h1>
          <p className="text-gray-600 mb-8">
            Enter the quiz PIN and your name to join
          </p>

          <form onSubmit={handleJoin} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                <p className="text-sm">{error}</p>
              </div>
            )}
            
            <div>
              <label htmlFor="pin" className="block text-sm font-medium text-gray-700 mb-2">
                Quiz PIN
              </label>
              <input
                type="text"
                id="pin"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter PIN"
                className="w-full px-4 py-3 text-center text-2xl font-bold border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                maxLength={6}
                required
              />
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Your Name
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                maxLength={20}
                required
              />
            </div>

            <button
              type="submit"
              disabled={isJoining || !pin || !name}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              {isJoining ? 'Joining...' : 'Join Quiz'}
            </button>
          </form>

          <div className="mt-6 text-sm text-gray-500">
            Need a PIN? Ask your quiz host!
          </div>
        </div>
      </div>
    </div>
  )
}