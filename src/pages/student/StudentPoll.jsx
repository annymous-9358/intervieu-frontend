import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import usePollStore from '../../store/pollStore';
import './StudentPoll.css';

const StudentPoll = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const { 
    currentPoll, 
    isActive, 
    responses, 
    getResults, 
    submitResponse,
    participants 
  } = usePollStore();

  const studentName = useMemo(() => 
    location.state?.studentName || sessionStorage.getItem('studentName'), 
    [location.state?.studentName]
  );

  // Initialize timer when poll becomes active
  useEffect(() => {
    if (currentPoll && isActive && currentPoll.code === code) {
      setTimeLeft(currentPoll.timeLimit || 60);
      setSelectedAnswer('');
      setIsSubmitted(false);
    }
  }, [currentPoll, isActive, code]);

  // Countdown timer
  useEffect(() => {
    if (timeLeft > 0 && isActive && !isSubmitted) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft, isActive, isSubmitted]);

  // Check if student has already submitted
  useEffect(() => {
    if (responses && studentName && responses[studentName]) {
      setIsSubmitted(true);
      setSelectedAnswer(responses[studentName].answer);
    }
  }, [responses, studentName]);

  // Redirect if no student name
  useEffect(() => {
    if (!studentName) {
      navigate('/student');
    }
  }, [studentName, navigate]);

  // Memoized formatted time
  const formattedTime = useMemo(() => {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, [timeLeft]);

  const handleSubmit = useCallback(() => {
    if (selectedAnswer && !isSubmitted && studentName) {
      setIsSubmitted(true);
      submitResponse(studentName, selectedAnswer);
    }
  }, [selectedAnswer, isSubmitted, studentName, submitResponse]);

  const handleAnswerSelect = useCallback((answer) => {
    if (!isSubmitted) {
      setSelectedAnswer(answer);
    }
  }, [isSubmitted]);

  if (!studentName) {
    return null;
  }

  // No poll active or wrong poll
  if (!currentPoll || currentPoll.code !== code) {
    return (
      <div className="student-poll">
        <div className="waiting-screen">
          <div className="brand-badge">
            <span className="badge-icon">⭐</span>
            Intervue Poll
          </div>
          <div className="waiting-content">
            <h2>Waiting for Poll</h2>
            <p>No active poll found with code: <strong>{code}</strong></p>
            <p>Please wait for the teacher to start a poll.</p>
            <button onClick={() => navigate('/student')} className="back-btn">
              Join Different Poll
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Poll ended - show results
  if (!isActive) {
    const results = getResults();
    const totalResponses = Object.values(results).reduce((sum, count) => sum + count, 0);

    return (
      <div className="student-poll">
        <div className="results-screen">
          <div className="brand-badge">
            <span className="badge-icon">⭐</span>
            Intervue Poll
          </div>
          
          <div className="question-header">
            <h2 className="question-title">Poll Results</h2>
            <div className="timer completed">
              <span className="timer-icon">⏰</span>
              Time's Up!
            </div>
          </div>

          <div className="question-card">
            <div className="question-text-header">
              {currentPoll.question}
            </div>

            <div className="results-options">
              {currentPoll.options.map((option, index) => {
                const count = results[option] || 0;
                const percentage = totalResponses > 0 ? Math.round((count / totalResponses) * 100) : 0;
                const isCorrect = currentPoll.correctAnswers[index];
                const wasMyAnswer = selectedAnswer === option;

                return (
                  <div 
                    key={option} 
                    className={`result-option ${isCorrect ? 'correct' : ''} ${wasMyAnswer ? 'my-answer' : ''}`}
                  >
                    <div className="option-content">
                      <div className="option-number">{index + 1}</div>
                      <span className="option-text">{option}</span>
                      {isCorrect && <span className="correct-badge">✓ Correct</span>}
                      {wasMyAnswer && <span className="my-badge">Your Answer</span>}
                    </div>
                    <div className="result-bar">
                      <div 
                        className="result-fill" 
                        style={{width: `${percentage}%`}}
                      ></div>
                      <span className="result-percentage">{percentage}% ({count})</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="results-summary">
              <p><strong>Total Responses:</strong> {totalResponses}</p>
              <p><strong>Participants:</strong> {participants.length}</p>
            </div>
          </div>

          <div className="waiting-message">
            Wait for the teacher to start the next poll.
          </div>
        </div>
      </div>
    );
  }

  // Active poll - voting screen
  return (
    <div className="student-poll">
      <div className="voting-screen">
        <div className="brand-badge">
          <span className="badge-icon">⭐</span>
          Intervue Poll
        </div>
        
        <div className="question-header">
          <h2 className="question-title">Poll Question</h2>
          <div className={`timer ${timeLeft <= 10 ? 'urgent' : ''}`} aria-label={`Time remaining: ${formattedTime}`}>
            <span className="timer-icon" aria-hidden="true">⏰</span>
            {formattedTime}
          </div>
        </div>

        <div className="question-card">
          <div className="question-text-header">
            {currentPoll.question}
          </div>

          <div className="voting-options" role="radiogroup" aria-label="Answer options">
            {currentPoll.options.map((option, index) => (
              <label 
                key={option} 
                className={`voting-option ${selectedAnswer === option ? 'selected' : ''} ${isSubmitted ? 'disabled' : ''}`}
                aria-label={`Option ${index + 1}: ${option}`}
              >
                <input
                  type="radio"
                  name="answer"
                  value={option}
                  checked={selectedAnswer === option}
                  onChange={(e) => handleAnswerSelect(e.target.value)}
                  disabled={isSubmitted}
                  aria-describedby={`option-${index}`}
                />
                <div className="option-content" id={`option-${index}`}>
                  <div className="option-number" aria-hidden="true">{index + 1}</div>
                  <span className="option-text">{option}</span>
                </div>
              </label>
            ))}
          </div>

          <button
            onClick={handleSubmit}
            disabled={!selectedAnswer || isSubmitted}
            className="submit-btn"
            aria-label={isSubmitted ? 'Answer submitted' : 'Submit your answer'}
          >
            {isSubmitted ? (
              <>
                <span className="check-icon">✓</span>
                Submitted!
              </>
            ) : (
              'Submit Answer'
            )}
          </button>

          {isSubmitted && (
            <div className="submitted-message">
              <p>Your answer has been recorded!</p>
              <p>Waiting for other participants...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentPoll;
