import TeacherAccount from '../features/auth/TeacherAccount'
import QuizHub from '../features/teacher-ide/components/QuizHub'

export default function TeacherHub() {
  return <QuizHub account={<TeacherAccount />} />
}
