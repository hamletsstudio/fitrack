import { useNavigate, useLocation } from 'react-router-dom'
import { ChevronLeft, User } from 'lucide-react'
import { cn } from '../../lib/utils'

interface HeaderProps {
  title?: string
  showBack?: boolean
  showProfile?: boolean
}

export function Header({ title, showBack = false, showProfile = true }: HeaderProps) {
  const navigate = useNavigate()
  const location = useLocation()

  const isHome = location.pathname === '/'

  return (
    <header className="sticky top-0 z-40 bg-neutral-50/80 backdrop-blur-lg border-b border-neutral-100">
      <div className="flex items-center justify-between h-14 px-4">
        <div className="flex items-center gap-2">
          {showBack && !isHome && (
            <button
              onClick={() => navigate(-1)}
              className="p-2 -ml-2 rounded-xl text-neutral-600 hover:bg-neutral-100 transition-colors"
            >
              <ChevronLeft size={22} />
            </button>
          )}
          {title && (
            <h1 className={cn('font-semibold text-lg text-neutral-800', showBack && 'ml-1')}>
              {title}
            </h1>
          )}
        </div>

        {showProfile && (
          <button
            onClick={() => navigate('/profile')}
            className="p-2 -mr-2 rounded-xl text-neutral-600 hover:bg-neutral-100 transition-colors"
          >
            <User size={22} />
          </button>
        )}
      </div>
    </header>
  )
}
