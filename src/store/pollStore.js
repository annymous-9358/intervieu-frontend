import { create } from 'zustand';

const usePollStore = create((set, get) => ({
  // Poll State
  currentPoll: null,
  pollId: null,
  isActive: false,
  
  // Participants
  participants: [],
  responses: {},
  
  // Teacher Actions
  createPoll: (pollData) => {
    const pollId = `poll_${Date.now()}`;
    const poll = {
      id: pollId,
      ...pollData,
      createdAt: new Date().toISOString(),
      startedAt: null,
      endedAt: null,
      isActive: false
    };
    
    set({
      currentPoll: poll,
      pollId: pollId,
      responses: {},
      participants: []
    });
    
    return pollId;
  },
  
  startPoll: () => {
    const { currentPoll } = get();
    if (!currentPoll) return;
    
    set({
      currentPoll: {
        ...currentPoll,
        startedAt: new Date().toISOString(),
        isActive: true
      },
      isActive: true,
      responses: {}
    });
  },
  
  endPoll: () => {
    const { currentPoll } = get();
    if (!currentPoll) return;
    
    set({
      currentPoll: {
        ...currentPoll,
        endedAt: new Date().toISOString(),
        isActive: false
      },
      isActive: false
    });
  },
  
  // Student Actions
  joinPoll: (pollCode, studentName) => {
    const { currentPoll, participants } = get();
    
    // Check if poll exists and matches the code
    if (!currentPoll || currentPoll.code !== pollCode) {
      return false;
    }
    
    const existingParticipant = participants.find(p => p.name === studentName);
    
    if (!existingParticipant) {
      set({
        participants: [
          ...participants,
          {
            id: `student_${Date.now()}`,
            name: studentName,
            joinedAt: new Date().toISOString(),
            hasResponded: false
          }
        ]
      });
    }
    
    return true;
  },
  
  submitResponse: (studentName, response) => {
    const { responses, participants } = get();
    
    set({
      responses: {
        ...responses,
        [studentName]: {
          answer: response,
          submittedAt: new Date().toISOString()
        }
      },
      participants: participants.map(p => 
        p.name === studentName 
          ? { ...p, hasResponded: true }
          : p
      )
    });
  },
  
  // Utility Functions
  getResults: () => {
    const { currentPoll, responses } = get();
    if (!currentPoll) return {};
    
    const results = {};
    currentPoll.options.forEach(option => {
      results[option] = 0;
    });
    
    Object.values(responses).forEach(response => {
      if (results.hasOwnProperty(response.answer)) {
        results[response.answer]++;
      }
    });
    
    return results;
  },
  
  getResponseCount: () => {
    const { responses } = get();
    return Object.keys(responses).length;
  },
  
  getParticipantCount: () => {
    const { participants } = get();
    return participants.length;
  },
  
  // Reset store
  resetPoll: () => {
    set({
      currentPoll: null,
      pollId: null,
      isActive: false,
      participants: [],
      responses: {}
    });
  }
}));

export default usePollStore;