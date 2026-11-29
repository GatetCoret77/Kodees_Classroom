import { useAuth0 } from '@auth0/auth0-react'
import { useSearchParams } from 'react-router-dom'
import TeacherDashboard from '../features/dashboard/components/TeacherDashboard'
import { auth0Config } from '../features/auth/authConfig'
import { DEMO_TEACHER_AVATAR_SUBJECT, getSavedTeacherAvatar } from '../lib/studentProfiles'

export default function Teacher() {
  const [params] = useSearchParams()
  const room = params.get('room') ?? ''
  return auth0Config
    ? <Auth0TeacherDashboard room={room} />
    : <TeacherDashboard room={room} avatar={getSavedTeacherAvatar(DEMO_TEACHER_AVATAR_SUBJECT)} />
}

function Auth0TeacherDashboard({ room }: { room: string }) {
  const { user } = useAuth0()
  return <TeacherDashboard room={room} avatar={getSavedTeacherAvatar(user?.sub)} />
}
