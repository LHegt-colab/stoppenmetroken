import { useEffect, useState } from 'react'
import { useProfile } from '../context/ProfileContext'
import useQuitStats from '../hooks/useQuitStats'
import useAchievements from '../hooks/useAchievements'

export default function AchievementToast() {
  const { profile } = useProfile()
  const stats = useQuitStats(profile)
  const { newlyUnlocked, clearNewlyUnlocked } = useAchievements(profile, stats)
  const [visible, setVisible] = useState(false)
  const [current, setCurrent] = useState(null)

  useEffect(() => {
    if (newlyUnlocked && newlyUnlocked.length > 0) {
      setCurrent(newlyUnlocked[0])
      setVisible(true)
      const timer = setTimeout(() => {
        setVisible(false)
        setTimeout(() => {
          clearNewlyUnlocked()
          setCurrent(null)
        }, 500)
      }, 4000)
      return () => clearTimeout(timer)
    }
  }, [newlyUnlocked, clearNewlyUnlocked])

  if (!current) return null

  return (
    <div
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-[100] transition-all duration-500 ${
        visible
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 -translate-y-4'
      }`}
    >
      <div className="bg-gradient-to-r from-amber-400 to-amber-500 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 min-w-72">
        <span className="text-4xl">{current.icon}</span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider opacity-90">
            Prestatie behaald!
          </p>
          <p className="font-bold text-lg">{current.title}</p>
          <p className="text-sm opacity-90">{current.description}</p>
        </div>
      </div>
    </div>
  )
}
