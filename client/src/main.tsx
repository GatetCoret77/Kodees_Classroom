import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import Home from './pages/Home'
import Teacher from './pages/Teacher'
import Student from './pages/Student'
import TeacherIde from './pages/TeacherIde'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/teacher" element={<Teacher />} />
        <Route path="/teacher/ide" element={<TeacherIde />} />
        <Route path="/student" element={<Student />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
