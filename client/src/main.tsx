import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AuthProvider from './features/auth/AuthProvider'
import RequireTeacher from './features/auth/RequireTeacher'
import './index.css'
import Home from './pages/Home'
import Teacher from './pages/Teacher'
import Student from './pages/Student'
import QuizEdit from './pages/QuizEdit'
import QuizPlay from './pages/QuizPlay'
import TeacherHub from './pages/TeacherHub'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/teacher" element={<RequireTeacher><Teacher /></RequireTeacher>} />
          <Route path="/teacher/hub" element={<RequireTeacher><TeacherHub /></RequireTeacher>} />
          <Route path="/teacher/hub/:quizId/edit" element={<RequireTeacher><QuizEdit /></RequireTeacher>} />
          <Route path="/teacher/hub/:quizId/play" element={<RequireTeacher><QuizPlay /></RequireTeacher>} />
          {/* Los alumnos entran sin cuenta, como en un Kahoot */}
          <Route path="/student" element={<Student />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
