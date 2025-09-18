'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function HomePage() {
  const [connecting, setConnecting] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Sophia
          </h1>
          <p className="text-gray-600 mb-8">
            Create and join interactive quizzes in real-time
          </p>

          <div className="space-y-4">
            {/* Create a Quiz First */}
            <Link
              href="/create"
              className="block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              📝 Create Quiz
            </Link>
            
            {/* Host a Quiz */}
            <Link
              href="/host"
              className="block w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              🎤 Host Quiz
            </Link>

            {/* Join a Quiz */}
            <Link
              href="/join"
              className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              🎮 Join Quiz
            </Link>

            {/* My Quizzes */}
            <Link
              href="/dashboard"
              className="block w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              📁 My Quizzes
            </Link>
          </div>
          
          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-sm font-bold text-blue-800 mb-2">🚀 Quick Start Guide</h3>
            <ol className="text-xs text-blue-700 space-y-1">
              <li><strong>1.</strong> Create Quiz → Build questions</li>
              <li><strong>2.</strong> Host Quiz → Start live session</li>
              <li><strong>3.</strong> Share PIN → Let others join</li>
              <li><strong>4.</strong> Play & Compete!</li>
            </ol>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Ready to test your knowledge?
            </p>
            <div className="mt-2 flex justify-center space-x-2 text-xs text-gray-400">
              <span>Backend: {connecting ? 'Connecting...' : 'Ready'}</span>
              <span>•</span>
              <span>Socket.IO: Available</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}