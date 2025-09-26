import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SocketProvider } from './providers/SocketProvider';
import LandingPage from './pages/LandingPage';
import TeacherHome from './pages/teacher/TeacherHome';
import TeacherPoll from './pages/teacher/TeacherPoll';
import StudentHome from './pages/student/StudentHome';
import StudentPoll from './pages/student/StudentPoll';
import './App.css';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SocketProvider>
        <Router>
          <div className="App">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/teacher" element={<TeacherHome />} />
              <Route path="/teacher/poll/:code" element={<TeacherPoll />} />
              <Route path="/student" element={<StudentHome />} />
              <Route path="/student/poll/:code" element={<StudentPoll />} />
            </Routes>
          </div>
        </Router>
      </SocketProvider>
    </QueryClientProvider>
  );
}

export default App;
