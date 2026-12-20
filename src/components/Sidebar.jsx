
import { useState } from 'react'
import {
  LayoutDashboard,
  Package,
  MapPin,
  Wallet,
  Clock,
  UserRound,
  Settings,
  Headset,
  LogOut,
  
} from 'lucide-react'
const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Delivery Requests', icon: Package },
  { name: 'Active Delivery', icon: MapPin },
  { name: 'Earnings', icon: Wallet },
  { name: 'Delivery History', icon: Clock },
]

const bottomItems = [
  { name: 'My Profile', icon: UserRound },
  { name: 'Settings', icon: Settings },
  { name: 'Help & Support', icon: Headset },
]

export default function Sidebar() {
  const [active, setActive] = useState('Dashboard')

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-slate-200 bg-white p-5">

      {/* Logo */}
      <div className="mb-10 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
         <Package size={25} />
        </div>

        <div>
          <h1 className="text-xl font-bold text-slate-900">
            OdiKart
          </h1>
          <p className="text-xs text-slate-500">
            Delivery Partner
          </p>
        </div>
      </div>

      {/* Navigation */}
      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Main Menu
      </p>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = active === item.name

          return (
            <button
              key={item.name}
              onClick={() => setActive(item.name)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon size={19} />
              {item.name}
            </button>
          )
        })}
      </nav>

      {/* Bottom Navigation */}
      <div className="border-t border-slate-100 pt-5">
        {bottomItems.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.name}
              onClick={() => setActive(item.name)}
              className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-600 transition hover:bg-slate-100"
            >
              <Icon size={19} />
              {item.name}
            </button>
          )
        })}

        {/* Online Status */}
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-green-50 p-3">
          <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
          <div>
            <p className="text-sm font-semibold text-green-700">
              You're Online
            </p>
            <p className="text-xs text-green-600">
              Ready for deliveries
            </p>
          </div>
        </div>

        {/* Logout */}
        <button className="mt-4 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50">
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </aside>
  )
}
