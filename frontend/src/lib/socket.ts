'use client'

import { io, Socket } from 'socket.io-client'

class SocketService {
  private socket: Socket | null = null
  private isConnected: boolean = false

  connect(): Promise<Socket> {
    return new Promise((resolve, reject) => {
      if (this.socket && this.isConnected) {
        resolve(this.socket)
        return
      }

      const serverUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3004'
      
      this.socket = io(serverUrl, {
        transports: ['websocket', 'polling'],
        autoConnect: true,
      })

      this.socket.on('connect', () => {
        console.log('Connected to server:', this.socket?.id)
        this.isConnected = true
        resolve(this.socket!)
      })

      this.socket.on('disconnect', () => {
        console.log('Disconnected from server')
        this.isConnected = false
      })

      this.socket.on('connect_error', (error) => {
        console.error('Connection error:', error)
        reject(error)
      })
    })
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
      this.isConnected = false
    }
  }

  // Quiz participant methods
  async joinQuiz(pin: string, name: string): Promise<any> {
    const socket = await this.connect()
    
    return new Promise((resolve, reject) => {
      // Listen for success response
      socket.once('joined-session', (data) => {
        resolve(data)
      })

      // Listen for error response
      socket.once('join-error', (error) => {
        reject(error)
      })

      // Send join request
      socket.emit('participant-join', { pin, name })
    })
  }

  // Host methods
  async createSession(pin: string, quizId: string, hostId: string): Promise<any> {
    const socket = await this.connect()
    
    return new Promise((resolve, reject) => {
      socket.once('session-created', (data) => {
        resolve(data)
      })

      socket.emit('host-create-session', { pin, quizId, hostId })
    })
  }

  // Event listeners
  onParticipantJoined(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('participant-joined', callback)
    }
  }

  onQuizStarted(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('quiz-started', callback)
    }
  }

  onNewQuestion(callback: (data: any) => void) {
    if (this.socket) {
      console.log('🔊 Setting up new-question listener')
      this.socket.on('new-question', (data) => {
        console.log('📝 Socket received new-question:', data)
        callback(data)
      })
    } else {
      console.log('❌ No socket available for new-question listener')
    }
  }

  onLeaderboardUpdate(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('leaderboard-update', callback)
    }
  }

  onQuizEnded(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('quiz-ended', callback)
    }
  }

  // Submit answer
  submitAnswer(pin: string, answer: string, timeElapsed: number) {
    if (this.socket) {
      this.socket.emit('submit-answer', { pin, answer, timeElapsed })
    }
  }

  // Remove event listeners
  off(event: string) {
    if (this.socket) {
      this.socket.off(event)
    }
  }

  getSocket(): Socket | null {
    return this.socket
  }

  isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true
  }
}

// Export singleton instance
export const socketService = new SocketService()
export default socketService