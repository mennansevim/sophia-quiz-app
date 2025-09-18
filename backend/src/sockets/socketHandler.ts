import { Server, Socket } from 'socket.io';

interface QuizSession {
  id: string;
  pin: string;
  hostId: string;
  participants: Map<string, Participant>;
  currentQuestion: number;
  currentQuestionData: any; // Store current question for answer validation
  isActive: boolean;
  quiz: any; // Will be replaced with proper Quiz type later
}

interface Participant {
  id: string;
  name: string;
  score: number;
  socket: Socket;
}

// Store active quiz sessions
const activeSessions = new Map<string, QuizSession>();

export const initializeSocket = (io: Server): void => {
  io.on('connection', (socket: Socket) => {
    console.log(`🔌 User connected: ${socket.id}`);

    // Host creates a new quiz session
    socket.on('host-create-session', (data: { pin: string; quizId: string; hostId: string }) => {
      const { pin, quizId, hostId } = data;
      
      // Create new session
      const session: QuizSession = {
        id: `session-${pin}`,
        pin,
        hostId: socket.id, // Use actual socket ID as host ID
        participants: new Map(),
        currentQuestion: 0,
        currentQuestionData: null,
        isActive: false,
        quiz: { id: quizId } // Placeholder
      };

      activeSessions.set(pin, session);
      socket.join(`session-${pin}`);
      
      console.log(`📊 Session created with PIN: ${pin} by host: ${socket.id}`);
      socket.emit('session-created', { pin, sessionId: session.id });
    });

    // Participant joins a quiz session
    socket.on('participant-join', (data: { pin: string; name: string }) => {
      const { pin, name } = data;
      const session = activeSessions.get(pin);

      if (!session) {
        console.log(`❌ Join failed: Invalid PIN ${pin}`);
        socket.emit('join-error', { message: 'Invalid PIN. Please check the PIN and try again.' });
        return;
      }

      if (session.isActive) {
        console.log(`❌ Join failed: Quiz ${pin} already started`);
        socket.emit('join-error', { message: 'Quiz has already started. You cannot join now.' });
        return;
      }

      // Check if name already exists
      const nameExists = Array.from(session.participants.values()).some(p => p.name === name);
      if (nameExists) {
        console.log(`❌ Join failed: Name '${name}' already taken in session ${pin}`);
        socket.emit('join-error', { message: 'This name is already taken. Please choose a different name.' });
        return;
      }

      // Add participant to session
      const participant: Participant = {
        id: socket.id,
        name,
        score: 0,
        socket
      };

      session.participants.set(socket.id, participant);
      socket.join(`session-${pin}`);

      console.log(`👤 ${name} joined session ${pin} (${session.participants.size} participants)`);
      
      // Notify participant they joined successfully
      socket.emit('joined-session', { pin, name, sessionId: session.id });
      
      // Notify everyone in the session about new participant
      io.to(`session-${pin}`).emit('participant-joined', {
        participant: { id: socket.id, name, score: 0 },
        totalParticipants: session.participants.size
      });
    });

    // Host starts the quiz
    socket.on('host-start-quiz', (data: { pin: string }) => {
      const { pin } = data;
      const session = activeSessions.get(pin);

      if (!session || session.hostId !== socket.id) {
        socket.emit('error', { message: 'Unauthorized or invalid session' });
        return;
      }

      session.isActive = true;
      session.currentQuestion = 0;

      console.log(`🚀 Quiz started for session ${pin}`);
      
      // Notify all participants that quiz is starting
      io.to(`session-${pin}`).emit('quiz-started', {
        message: 'Quiz is starting!',
        totalQuestions: 10 // Placeholder
      });
    });

    // Host sends next question
    socket.on('host-next-question', (data: { pin: string; question: any }) => {
      const { pin, question } = data;
      const session = activeSessions.get(pin);

      if (!session || session.hostId !== socket.id) {
        socket.emit('error', { message: 'Unauthorized or invalid session' });
        return;
      }

      session.currentQuestion += 1;
      session.currentQuestionData = question; // Store current question for answer validation

      console.log(`❓ Question ${session.currentQuestion} sent to session ${pin}`);
      console.log('📋 Question data:', question);
      
      // Send question to all participants
      io.to(`session-${pin}`).emit('new-question', question);
    });

    // Participant submits answer
    socket.on('submit-answer', (data: { pin: string; answer: string; timeElapsed: number }) => {
      const { pin, answer, timeElapsed } = data;
      const session = activeSessions.get(pin);

      if (!session) {
        socket.emit('error', { message: 'Invalid session' });
        return;
      }

      const participant = session.participants.get(socket.id);
      if (!participant) {
        socket.emit('error', { message: 'Not a participant in this session' });
        return;
      }

      const currentQuestion = session.currentQuestionData;
      if (!currentQuestion) {
        socket.emit('error', { message: 'No active question' });
        return;
      }

      console.log(`✅ ${participant.name} submitted answer: "${answer}"`);
      console.log(`📋 Question options:`, currentQuestion.options);
      console.log(`🎯 Correct answer index:`, currentQuestion.correctAnswer);
      
      // Calculate if answer is correct
      const correctAnswerText = currentQuestion.options[currentQuestion.correctAnswer];
      const isCorrect = answer === correctAnswerText;
      
      console.log(`✅ Correct answer: "${correctAnswerText}"`);
      console.log(`🔍 Is correct: ${isCorrect}`);
      
      // Calculate score based on correctness and speed
      let pointsEarned = 0;
      if (isCorrect) {
        const maxPoints = currentQuestion.points || 1000;
        const timeLimit = currentQuestion.timeLimit || 30;
        const timeBonus = Math.max(0, (timeLimit * 1000 - timeElapsed) / (timeLimit * 1000));
        pointsEarned = Math.round(maxPoints * (0.5 + 0.5 * timeBonus)); // 50% base + 50% speed bonus
        
        // Update participant score
        participant.score += pointsEarned;
        
        console.log(`💪 ${participant.name} earned ${pointsEarned} points! Total: ${participant.score}`);
      } else {
        console.log(`❌ ${participant.name} got it wrong. No points earned.`);
      }
      
      // Acknowledge the answer with result
      socket.emit('answer-submitted', { 
        message: isCorrect ? 'Correct!' : 'Incorrect!',
        isCorrect,
        pointsEarned,
        correctAnswer: correctAnswerText,
        timeElapsed 
      });

      // Notify host about the submission
      io.to(session.hostId).emit('answer-received', {
        participantId: socket.id,
        participantName: participant.name,
        answer,
        isCorrect,
        pointsEarned,
        timeElapsed,
        newScore: participant.score
      });
      
      // Broadcast updated leaderboard to all participants
      const leaderboard = Array.from(session.participants.values())
        .map(p => ({ id: p.id, name: p.name, score: p.score }))
        .sort((a, b) => b.score - a.score);
        
      io.to(`session-${pin}`).emit('leaderboard-update', { leaderboard });
    });

    // Get current leaderboard
    socket.on('get-leaderboard', (data: { pin: string }) => {
      const { pin } = data;
      const session = activeSessions.get(pin);

      if (!session) {
        socket.emit('error', { message: 'Invalid session' });
        return;
      }

      // Convert participants to leaderboard format
      const leaderboard = Array.from(session.participants.values())
        .map(p => ({ id: p.id, name: p.name, score: p.score }))
        .sort((a, b) => b.score - a.score);

      socket.emit('leaderboard-update', { leaderboard });
    });

    // Host ends the quiz
    socket.on('host-end-quiz', (data: { pin: string }) => {
      const { pin } = data;
      const session = activeSessions.get(pin);

      if (!session || session.hostId !== socket.id) {
        socket.emit('error', { message: 'Unauthorized or invalid session' });
        return;
      }

      console.log(`🏁 Quiz ended for session ${pin}`);
      
      // Generate final leaderboard
      const finalLeaderboard = Array.from(session.participants.values())
        .map(p => ({ id: p.id, name: p.name, score: p.score }))
        .sort((a, b) => b.score - a.score);
      
      // Send final results to all participants
      io.to(`session-${pin}`).emit('quiz-ended', {
        message: 'Quiz completed!',
        finalLeaderboard,
        totalQuestions: session.currentQuestion
      });
      
      // Clean up session
      activeSessions.delete(pin);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${socket.id}`);

      // Find and clean up any sessions this socket was part of
      for (const [pin, session] of activeSessions.entries()) {
        if (session.hostId === socket.id) {
          // Host disconnected - end the session
          io.to(`session-${pin}`).emit('session-ended', { 
            reason: 'Host disconnected' 
          });
          activeSessions.delete(pin);
          console.log(`🏁 Session ${pin} ended - host disconnected`);
        } else if (session.participants.has(socket.id)) {
          // Participant disconnected
          const participant = session.participants.get(socket.id);
          session.participants.delete(socket.id);
          
          if (participant) {
            io.to(`session-${pin}`).emit('participant-left', {
              participant: { id: socket.id, name: participant.name },
              totalParticipants: session.participants.size
            });
            console.log(`👋 ${participant.name} left session ${pin}`);
          }
        }
      }
    });
  });

  console.log('🔌 Socket.IO initialized successfully');
};