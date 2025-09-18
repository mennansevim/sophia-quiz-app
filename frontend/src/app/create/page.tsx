'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Question {
  id: string
  title: string
  options: string[]
  correctAnswer: number
  timeLimit: number
  points: number
}

export default function CreateQuizPage() {
  const [quizTitle, setQuizTitle] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestion, setCurrentQuestion] = useState({
    title: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    timeLimit: 30,
    points: 1000
  })
  const [isCreating, setIsCreating] = useState(false)
  const router = useRouter()

  const addQuestion = () => {
    if (currentQuestion.title && currentQuestion.options.every(opt => opt.trim())) {
      const newQuestion: Question = {
        id: Date.now().toString(),
        ...currentQuestion
      }
      setQuestions([...questions, newQuestion])
      setCurrentQuestion({
        title: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        timeLimit: 30,
        points: 1000
      })
    }
  }

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id))
  }

  const saveQuiz = async () => {
    if (!quizTitle || questions.length === 0) return

    setIsCreating(true)
    try {
      // Save quiz to localStorage for now (in real app, this would go to backend)
      const quiz = {
        id: Date.now().toString(),
        title: quizTitle,
        questions,
        createdAt: new Date().toISOString()
      }

      const existingQuizzes = JSON.parse(localStorage.getItem('userQuizzes') || '[]')
      localStorage.setItem('userQuizzes', JSON.stringify([...existingQuizzes, quiz]))

      router.push('/dashboard')
    } catch (error) {
      console.error('Error saving quiz:', error)
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Create New Quiz</h1>
              <p className="text-gray-600">Build your interactive quiz</p>
            </div>
            <Link
              href="/dashboard"
              className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition duration-200"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Quiz Creation Form */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="mb-6">
              <label htmlFor="quizTitle" className="block text-sm font-medium text-gray-700 mb-2">
                Quiz Title
              </label>
              <input
                type="text"
                id="quizTitle"
                value={quizTitle}
                onChange={(e) => setQuizTitle(e.target.value)}
                placeholder="Enter quiz title"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                maxLength={100}
              />
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Add Question</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Question</label>
                  <input
                    type="text"
                    value={currentQuestion.title}
                    onChange={(e) => setCurrentQuestion({...currentQuestion, title: e.target.value})}
                    placeholder="Enter your question"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Answer Options</label>
                  {currentQuestion.options.map((option, index) => (
                    <div key={index} className="flex items-center mb-2">
                      <input
                        type="radio"
                        name="correctAnswer"
                        checked={currentQuestion.correctAnswer === index}
                        onChange={() => setCurrentQuestion({...currentQuestion, correctAnswer: index})}
                        className="mr-3"
                      />
                      <input
                        type="text"
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...currentQuestion.options]
                          newOptions[index] = e.target.value
                          setCurrentQuestion({...currentQuestion, options: newOptions})
                        }}
                        placeholder={`Option ${index + 1}`}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  ))}
                  <p className="text-xs text-gray-500 mt-1">Select the radio button for the correct answer</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Time Limit (seconds)</label>
                    <input
                      type="number"
                      value={currentQuestion.timeLimit}
                      onChange={(e) => setCurrentQuestion({...currentQuestion, timeLimit: parseInt(e.target.value)})}
                      min="10"
                      max="120"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Points</label>
                    <input
                      type="number"
                      value={currentQuestion.points}
                      onChange={(e) => setCurrentQuestion({...currentQuestion, points: parseInt(e.target.value)})}
                      min="100"
                      max="2000"
                      step="100"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <button
                  onClick={addQuestion}
                  disabled={!currentQuestion.title || !currentQuestion.options.every(opt => opt.trim())}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition duration-200"
                >
                  Add Question
                </button>
              </div>
            </div>
          </div>

          {/* Questions List */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-800">Questions ({questions.length})</h3>
              {questions.length > 0 && (
                <button
                  onClick={saveQuiz}
                  disabled={isCreating || !quizTitle}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition duration-200"
                >
                  {isCreating ? 'Saving...' : 'Save Quiz'}
                </button>
              )}
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {questions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">❓</div>
                  <p>No questions added yet</p>
                  <p className="text-sm">Add your first question to get started</p>
                </div>
              ) : (
                questions.map((question, index) => (
                  <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-gray-800">
                        Q{index + 1}: {question.title}
                      </h4>
                      <button
                        onClick={() => removeQuestion(question.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      {question.options.map((option, optIndex) => (
                        <div key={optIndex} className={`${optIndex === question.correctAnswer ? 'font-medium text-green-600' : ''}`}>
                          {String.fromCharCode(65 + optIndex)}. {option} {optIndex === question.correctAnswer && '✓'}
                        </div>
                      ))}
                      <div className="text-xs text-gray-500 mt-2">
                        {question.timeLimit}s • {question.points} points
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}