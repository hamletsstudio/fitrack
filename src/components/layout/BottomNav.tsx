import { NavLink } from 'react-router-dom'
import { Home, Utensils, Dumbbell, Scale, Moon, Syringe } from 'lucide-react'
import { cn } from '../../lib/utils'

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/food', icon: Utensils, label: 'Food' },
  { to: '/exercise', icon: Dumbbell, label: 'Exercise' },
  { to: '/weight', icon: Scale, label: 'Weight' },
  { to: '/cycle', icon: Moon, label: 'Cycle' },
  { to: '/medication', icon: Syringe, label: 'Meds' },
]

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-t border-neutral-100">
      <div
        className="flex items-center justify-around h-16"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center w-full h-full transition-colors',
                isActive ? 'text-accent-500' : 'text-neutral-400 hover:text-neutral-600'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                <span className={cn('text-[10px] mt-1', isActive && 'font-medium')}>
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
