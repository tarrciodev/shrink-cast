import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

export default function Layout() {
  return (
    <>
      <Sidebar />
      <main className="ml-64 min-h-screen flex flex-col">
        <TopBar />
        <div className="flex-1">
          <Outlet />
        </div>
      </main>
      {/* Global dot pattern background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-[-1] dot-pattern" />
    </>
  )
}
