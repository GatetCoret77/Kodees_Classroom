import { useSearchParams } from 'react-router-dom'
import TeacherDashboard from '../features/dashboard/components/TeacherDashboard'

export default function Teacher() {
  const [params] = useSearchParams()
  return <TeacherDashboard room={params.get('room') ?? ''} />
}
