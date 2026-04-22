import { useState } from 'react'
import { Sidebar } from './components/Sidebar.jsx'
import { ObjectsPage } from './pages/ObjectsPage.jsx'
import { Toast } from './components/Toast.jsx'

export default function App() {
  const [filter, setFilter] = useState('all')
  const [toast, setToast] = useState(null)
  const [stats, setStats] = useState(null)

  function showToast(message, type = 'success') {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      <Sidebar activeFilter={filter} onFilterChange={setFilter} stats={stats} />
      <main className="flex-1 overflow-auto">
        <ObjectsPage filter={filter} onToast={showToast} onStats={setStats} />
      </main>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
