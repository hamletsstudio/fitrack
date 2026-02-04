import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { Layout } from './components/layout'
import {
  Dashboard,
  Food,
  Exercise,
  Weight,
  Mood,
  Medication,
  Cycle,
  Profile,
  Login,
  Register,
  Stats,
} from './pages'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes */}
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/food" element={<Food />} />
            <Route path="/exercise" element={<Exercise />} />
            <Route path="/weight" element={<Weight />} />
            <Route path="/mood" element={<Mood />} />
            <Route path="/medication" element={<Medication />} />
            <Route path="/cycle" element={<Cycle />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
