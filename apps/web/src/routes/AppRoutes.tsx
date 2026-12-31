import { Routes, Route, Navigate } from 'react-router-dom'
import Login from '@/views/auth/Login'
import Signup from '@/views/auth/Signup'
import Dashboard from '@/views/dashboard/Dashboard'
import ProtectedRoute from '@/routes/ProtectedRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>

      <Route path="*" element={<h1>404 - Page not found</h1>} />
    </Routes>
  )
}