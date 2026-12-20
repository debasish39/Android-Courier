
import {
  Bell,
  Search,
  ChevronDown,
  Menu,
} from 'lucide-react'

export default function Navbar({ onMenuClick }) {
  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">

      {/* Left Section */}
      <div className="flex items-center gap-4">
    <button
  onClick={onMenuClick}
  aria-label="Open sidebar"
  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
>
  <Menu size={22} />
</button>

        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Welcome back, Partner!
          </h2>
          <p className="text-sm text-slate-500">
            Here's your delivery overview today.
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-5">

        {/* Search */}
        <div className="hidden items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 md:flex">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-40 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        {/* Notifications */}
        <button className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100">
          <Bell size={21} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>

        {/* Profile */}
        <button className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-slate-50">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
            DP
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold text-slate-800">
              Delivery Partner
            </p>
            <p className="text-xs text-slate-500">
              OdiKart Partner
            </p>
          </div>

          <ChevronDown size={16} className="hidden text-slate-400 sm:block" />
        </button>

      </div>
    </header>
  )
}
