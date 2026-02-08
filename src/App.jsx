import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ProfileProvider, useProfile } from './context/ProfileContext'
import Navigation from './components/Navigation'
import Dashboard from './components/Dashboard'
import SetupWizard from './components/SetupWizard'
import MilestonesPage from './components/MilestonesPage'
import GamesPage from './components/GamesPage'
import CravingsPage from './components/CravingsPage'
import ProfilePage from './components/ProfilePage'
import MemoryGame from './components/games/MemoryGame'
import BreathingExercise from './components/games/BreathingExercise'
import WhackACraving from './components/games/WhackACraving'
import MotivationShuffle from './components/games/MotivationShuffle'
import AchievementToast from './components/AchievementToast'

function AppContent() {
  const { isSetup, loading } = useProfile()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-500 text-lg">QuitSpark laden...</p>
        </div>
      </div>
    )
  }

  if (!isSetup) {
    return <SetupWizard />
  }

  return (
    <div className="max-w-lg mx-auto min-h-screen pb-24">
      <AchievementToast />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/milestones" element={<MilestonesPage />} />
        <Route path="/games" element={<GamesPage />} />
        <Route path="/games/memory" element={<MemoryGame />} />
        <Route path="/games/breathing" element={<BreathingExercise />} />
        <Route path="/games/whack" element={<WhackACraving />} />
        <Route path="/games/motivation" element={<MotivationShuffle />} />
        <Route path="/cravings" element={<CravingsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
      <Navigation />
    </div>
  )
}

function App() {
  return (
    <Router>
      <ProfileProvider>
        <AppContent />
      </ProfileProvider>
    </Router>
  )
}

export default App
