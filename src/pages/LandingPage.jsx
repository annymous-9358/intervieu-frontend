import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

const ROLES = {
  STUDENT: 'student',
  TEACHER: 'teacher'
};

const LandingPage = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState('');

  const handleContinue = useCallback(() => {
    if (selectedRole === ROLES.STUDENT) {
      navigate('/student');
    } else if (selectedRole === ROLES.TEACHER) {
      navigate('/teacher');
    }
  }, [selectedRole, navigate]);

  const handleRoleSelect = useCallback((role) => {
    setSelectedRole(role);
  }, []);

  return (
    <div className="landing-page">
      <div className="landing-container">
        {/* Intervue Poll Badge */}
        <div className="brand-badge">
          <span className="badge-icon" aria-hidden="true">⭐</span>
          Intervue Poll
        </div>

        {/* Main Title */}
        <h1 className="main-title">Welcome to the Live Polling System</h1>
        <p className="main-subtitle">
          Please select the role that best describes you to begin using the live polling system
        </p>

        {/* Role Selection Cards */}
        <div className="role-cards" role="group" aria-label="Select your role">
          <button 
            type="button"
            className={`role-card ${selectedRole === ROLES.STUDENT ? 'selected' : ''}`}
            onClick={() => handleRoleSelect(ROLES.STUDENT)}
            aria-pressed={selectedRole === ROLES.STUDENT}
          >
            <h3 className="role-title">I'm a Student</h3>
            <p className="role-description">
              Submit answers and participate in live polls with real-time feedback
            </p>
          </button>

          <button 
            type="button"
            className={`role-card ${selectedRole === ROLES.TEACHER ? 'selected' : ''}`}
            onClick={() => handleRoleSelect(ROLES.TEACHER)}
            aria-pressed={selectedRole === ROLES.TEACHER}
          >
            <h3 className="role-title">I'm a Teacher</h3>
            <p className="role-description">
              Create and manage polls, ask questions, and monitor responses in real-time
            </p>
          </button>
        </div>

        {/* Continue Button */}
        <button 
          type="button"
          className={`continue-btn ${selectedRole ? 'enabled' : 'disabled'}`}
          onClick={handleContinue}
          disabled={!selectedRole}
          aria-label={selectedRole ? `Continue as ${selectedRole}` : 'Select a role to continue'}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default LandingPage;
