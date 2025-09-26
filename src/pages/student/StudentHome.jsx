import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import usePollStore from '../../store/pollStore';
import './StudentHome.css';

const StudentHome = () => {
  const [studentName, setStudentName] = useState('');
  const [pollCode, setPollCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { joinPoll } = usePollStore();

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    const trimmedName = studentName.trim();
    const trimmedCode = pollCode.trim().toLowerCase();
    
    if (!trimmedName) {
      alert('Please enter your name');
      return;
    }

    if (!trimmedCode) {
      alert('Please enter a poll code');
      return;
    }

    setIsLoading(true);
    
    try {
      // Store student name
      sessionStorage.setItem('studentName', trimmedName);
      
      // Try to join the poll with correct parameter order
      const success = joinPoll(trimmedCode, trimmedName);
      
      if (!success) {
        alert('Poll not found. Please check the poll code and try again.');
        setIsLoading(false);
        return;
      }
      
      // Simulate network delay for better UX
      await new Promise(resolve => setTimeout(resolve, 800));
      
      navigate(`/student/poll/${trimmedCode}`, { 
        state: { 
          studentName: trimmedName
        } 
      });
    } catch (error) {
      console.error('Join poll error:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [studentName, pollCode, navigate, joinPoll]);

  const handleNameChange = useCallback((e) => {
    setStudentName(e.target.value);
  }, []);

  const handleCodeChange = useCallback((e) => {
    setPollCode(e.target.value.toLowerCase());
  }, []);

  return (
    <div className="student-home">
      <div className="student-container">
        {/* Intervue Poll Badge */}
        <div className="brand-badge">
          <span className="badge-icon" aria-hidden="true">⭐</span>
          Intervue Poll
        </div>

        {/* Main Title */}
        <h1 className="main-title">Join Live Poll</h1>
        <p className="main-subtitle">
          Enter your name and poll code to participate in real-time polls and see how your responses compare with others
        </p>

        <form onSubmit={handleSubmit} className="student-form" noValidate>
          {/* Name Input */}
          <div className="form-group">
            <label htmlFor="studentName" className="form-label">
              Enter your Name
            </label>
            <input
              type="text"
              id="studentName"
              name="studentName"
              className="form-input name-input"
              value={studentName}
              onChange={handleNameChange}
              placeholder="Enter your name"
              maxLength={50}
              required
              aria-describedby={!studentName.trim() ? 'name-error' : undefined}
              autoComplete="name"
              autoFocus
            />
            {!studentName.trim() && (
              <div id="name-error" className="sr-only">
                Name is required
              </div>
            )}
          </div>

          {/* Poll Code Input */}
          <div className="form-group">
            <label htmlFor="pollCode" className="form-label">
              Poll Code
            </label>
            <input
              type="text"
              id="pollCode"
              name="pollCode"
              className="form-input code-input"
              value={pollCode}
              onChange={handleCodeChange}
              placeholder="Enter poll code (e.g., ABC123)"
              maxLength={10}
              required
              aria-describedby={!pollCode.trim() ? 'code-error' : undefined}
              style={{ textTransform: 'lowercase' }}
            />
            {!pollCode.trim() && (
              <div id="code-error" className="sr-only">
                Poll code is required
              </div>
            )}
          </div>

          {/* Continue Button */}
          <button
            type="submit"
            className="continue-btn"
            disabled={isLoading || !studentName.trim() || !pollCode.trim()}
            aria-label={isLoading ? 'Joining poll...' : 'Join poll'}
          >
            {isLoading ? (
              <>
                <span className="loading-spinner" aria-hidden="true"></span>
                Joining Poll...
              </>
            ) : (
              'Join Poll'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default React.memo(StudentHome);