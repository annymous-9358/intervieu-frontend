import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import usePollStore from '../../store/pollStore';
import './TeacherHome.css';

const DURATION_OPTIONS = [
  { value: '30 seconds', label: '30 seconds' },
  { value: '60 seconds', label: '60 seconds' },
  { value: '90 seconds', label: '90 seconds' },
  { value: '120 seconds', label: '2 minutes' }
];

const MAX_OPTIONS = 4;
const MAX_QUESTION_LENGTH = 500;

const TeacherHome = () => {
  const navigate = useNavigate();
  const { createPoll, startPoll } = usePollStore();
  
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [correctAnswers, setCorrectAnswers] = useState([true, false]);
  const [duration, setDuration] = useState('60 seconds');

  const questionCharCount = useMemo(() => question.length, [question]);
  const canAddOption = useMemo(() => options.length < MAX_OPTIONS, [options.length]);

  const addOption = useCallback(() => {
    if (canAddOption) {
      setOptions(prev => [...prev, '']);
      setCorrectAnswers(prev => [...prev, false]);
    }
  }, [canAddOption]);

  const updateOption = useCallback((index, value) => {
    setOptions(prev => {
      const newOptions = [...prev];
      newOptions[index] = value;
      return newOptions;
    });
  }, []);

  const toggleCorrectAnswer = useCallback((index) => {
    setCorrectAnswers(prev => {
      const newCorrectAnswers = [...prev];
      newCorrectAnswers[index] = !newCorrectAnswers[index];
      return newCorrectAnswers;
    });
  }, []);

  const handleQuestionChange = useCallback((e) => {
    const value = e.target.value;
    if (value.length <= MAX_QUESTION_LENGTH) {
      setQuestion(value);
    }
  }, []);

  const handleDurationChange = useCallback((e) => {
    setDuration(e.target.value);
  }, []);

  const handleAskQuestion = useCallback(() => {
    // Validate form
    const trimmedQuestion = question.trim();
    const validOptions = options.filter(opt => opt.trim().length > 0);
    
    if (!trimmedQuestion) {
      alert('Please enter a question');
      return;
    }
    
    if (validOptions.length < 2) {
      alert('Please add at least 2 options');
      return;
    }
    
    // Check if at least one correct answer is selected
    const hasCorrectAnswer = correctAnswers.some(answer => answer === true);
    if (!hasCorrectAnswer) {
      alert('Please mark at least one option as correct');
      return;
    }
    
    // Create poll data
    const pollData = {
      question: trimmedQuestion,
      options: validOptions,
      correctAnswers: correctAnswers.slice(0, validOptions.length),
      duration: duration,
      timeLimit: parseInt(duration.split(' ')[0]) // Extract number from "60 seconds"
    };
    
    // Create poll in store
    const pollId = createPoll(pollData);
    
    // Start the poll immediately
    startPoll();
    
    console.log('Poll created and started:', pollId);
    
    // Navigate to teacher poll management page
    navigate(`/teacher/poll/${pollId}`);
  }, [question, options, correctAnswers, duration, createPoll, startPoll, navigate]);

  const canAskQuestion = useMemo(() => {
    const hasQuestion = question.trim().length > 0;
    const hasEnoughOptions = options.filter(opt => opt.trim().length > 0).length >= 2;
    const hasCorrectAnswer = correctAnswers.some(answer => answer === true);
    return hasQuestion && hasEnoughOptions && hasCorrectAnswer;
  }, [question, options, correctAnswers]);

  return (
    <div className="teacher-home">
      <div className="teacher-container">
        <div className="brand-badge">
          <span className="badge-icon" aria-hidden="true">⭐</span>
          Intervue Poll
        </div>

        <h1 className="main-title">Let's Get Started</h1>
        <p className="main-subtitle">
          You'll have the ability to create and manage polls, ask questions, and monitor your students' responses in real-time.
        </p>

        <div className="poll-form">
          <div className="form-group">
            <div className="form-row">
              <div className="form-section">
                <label htmlFor="question" className="form-label">
                  Enter your question
                </label>
                <textarea
                  id="question"
                  name="question"
                  className="form-textarea"
                  placeholder="What is your question?"
                  value={question}
                  onChange={handleQuestionChange}
                  rows={4}
                  maxLength={MAX_QUESTION_LENGTH}
                  aria-describedby="char-count"
                />
                <div id="char-count" className="character-count">
                  {questionCharCount}/{MAX_QUESTION_LENGTH}
                </div>
              </div>
              <div className="form-section timer-section">
                <label htmlFor="duration" className="form-label">
                  {duration}
                </label>
                <select 
                  id="duration"
                  name="duration"
                  className="form-select"
                  value={duration}
                  onChange={handleDurationChange}
                  aria-label="Select poll duration"
                >
                  {DURATION_OPTIONS.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="options-section">
            <div className="options-header">
              <label className="form-label">Edit Options</label>
              <label className="form-label">Is it Correct?</label>
            </div>
            
            <div className="options-list">
              {options.map((option, index) => (
                <div key={index} className="option-row">
                  <div className="option-input-group">
                    <div className="option-number" aria-hidden="true">
                      {index + 1}
                    </div>
                    <input
                      type="text"
                      className="option-input"
                      placeholder={`Option ${index + 1}`}
                      value={option}
                      onChange={(e) => updateOption(index, e.target.value)}
                      aria-label={`Option ${index + 1}`}
                      maxLength={200}
                    />
                  </div>
                  <div className="correct-answer-group">
                    <label className="radio-option">
                      <input
                        type="radio"
                        name={`correct-${index}`}
                        checked={correctAnswers[index]}
                        onChange={() => toggleCorrectAnswer(index)}
                        aria-label="Yes, this is correct"
                      />
                      <span className="radio-label">Yes</span>
                    </label>
                    <label className="radio-option">
                      <input
                        type="radio"
                        name={`correct-${index}`}
                        checked={!correctAnswers[index]}
                        onChange={() => toggleCorrectAnswer(index)}
                        aria-label="No, this is not correct"
                      />
                      <span className="radio-label">No</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>

            {canAddOption && (
              <button 
                type="button"
                className="add-option-btn" 
                onClick={addOption}
                aria-label="Add another option"
              >
                + Add More option
              </button>
            )}
          </div>

          {/* Ask Question Button */}
          <div className="form-actions">
            <button 
              type="button"
              className={`ask-question-btn ${canAskQuestion ? 'enabled' : 'disabled'}`}
              onClick={handleAskQuestion}
              disabled={!canAskQuestion}
              aria-label="Ask question to students"
            >
              Ask Question
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherHome;
