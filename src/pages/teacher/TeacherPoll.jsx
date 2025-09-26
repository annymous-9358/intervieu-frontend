import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import usePollStore from '../../store/pollStore';
import './TeacherPoll.css';

const TeacherPoll = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const { 
    currentPoll, 
    isActive, 
    participants, 
    responses, 
    getResults, 
    getResponseCount, 
    getParticipantCount,
    endPoll,
    resetPoll 
  } = usePollStore();

  const [timeLeft, setTimeLeft] = useState(0);

  // Initialize timer
  useEffect(() => {
    if (currentPoll && isActive) {
      setTimeLeft(currentPoll.timeLimit || 60);
    }
  }, [currentPoll, isActive]);

  // Countdown timer
  useEffect(() => {
    if (timeLeft > 0 && isActive) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && isActive) {
      endPoll();
    }
  }, [timeLeft, isActive, endPoll]);

  // Redirect if no poll
  useEffect(() => {
    if (!currentPoll) {
      navigate('/teacher');
    }
  }, [currentPoll, navigate]);

  const handleEndPoll = () => {
    endPoll();
  };

  const handleNewPoll = () => {
    resetPoll();
    navigate('/teacher');
  };

  if (!currentPoll) {
    return (
      <div className="teacher-poll loading">
        <div className="loading-spinner">Loading poll...</div>
      </div>
    );
  }

  const results = getResults();
  const responseCount = getResponseCount();
  const participantCount = getParticipantCount();

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="teacher-poll">
      <div className="poll-container">
        {/* Poll Header */}
        <div className="poll-header">
          <div className="header-content">
            <div className="brand-badge">
              <span className="badge-icon">⭐</span>
              Intervue Poll
            </div>
            <div className="poll-info">
              <h1 className="poll-title">{currentPoll.question}</h1>
              <div className="poll-meta">
                <span className="poll-code">Poll Code: {code}</span>
                <span className="separator">•</span>
                <span className="poll-status">
                  {isActive ? 'Active' : 'Ended'}
                </span>
              </div>
            </div>
            <div className="poll-timer">
              <div className={`timer ${timeLeft <= 10 ? 'urgent' : ''}`}>
                <span className="timer-icon">⏰</span>
                {formatTime(timeLeft)}
              </div>
              {isActive && (
                <button onClick={handleEndPoll} className="end-poll-btn">
                  End Poll
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="poll-body">
          {/* Left Side - Results */}
          <div className="results-section">
            <div className="section-header">
              <h2>Live Results</h2>
              <span className="response-count">
                {responseCount} of {participantCount} responses
              </span>
            </div>

            <div className="results-grid">
              {currentPoll.options.map((option, index) => {
                const count = results[option] || 0;
                const percentage = responseCount > 0 ? Math.round((count / responseCount) * 100) : 0;
                const isCorrect = currentPoll.correctAnswers[index];

                return (
                  <div key={option} className={`result-item ${isCorrect ? 'correct' : ''}`}>
                    <div className="result-header">
                      <div className="option-info">
                        <span className="option-number">{index + 1}</span>
                        <span className="option-text">{option}</span>
                        {isCorrect && <span className="correct-badge">✓ Correct</span>}
                      </div>
                      <span className="result-percentage">{percentage}%</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <div className="result-count">{count} votes</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Side - Participants */}
          <div className="participants-section">
            <div className="section-header">
              <h2>Participants</h2>
              <span className="participant-count">{participantCount} joined</span>
            </div>

            <div className="participants-list">
              {participants.map((participant) => (
                <div key={participant.id} className="participant-item">
                  <div className="participant-info">
                    <span className="participant-name">{participant.name}</span>
                    <span className="participant-status">
                      {responses[participant.name] ? (
                        <span className="responded">
                          ✓ Answered: {responses[participant.name].answer}
                        </span>
                      ) : (
                        <span className="pending">⏳ Waiting...</span>
                      )}
                    </span>
                  </div>
                </div>
              ))}
              
              {participantCount === 0 && (
                <div className="no-participants">
                  <p>No participants yet</p>
                  <p className="poll-code-display">
                    Share poll code: <strong>{code}</strong>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Poll Actions */}
        {!isActive && (
          <div className="poll-actions">
            <button onClick={handleNewPoll} className="new-poll-btn">
              Create New Poll
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherPoll;