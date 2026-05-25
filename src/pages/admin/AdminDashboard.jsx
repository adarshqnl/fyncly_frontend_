import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

// ── Admin layout components ───────────────────────────────────────────────────
import AdminSidebar from './components/AdminSidebar'

// ── Tab components ────────────────────────────────────────────────────────────
import OverviewTab from './tabs/OverviewTab'
import UsersTab from './tabs/UsersTab'
import UserDetailTab from './tabs/UserDetailTab'
import ProjectsTab from './tabs/ProjectsTab'
import MessagesTab from './tabs/MessagesTab'
import TransactionsTab from './tabs/TransactionsTab'
import PricingTab from './tabs/PricingTab'
import ServicesTab from './tabs/ServicesTab'
import AdminsTab from './tabs/AdminsTab'

const API = 'http://localhost:5000/api'

// ── Page title mapping ────────────────────────────────────────────────────────
const TAB_TITLES = {
  overview: 'Dashboard Overview',
  admins: 'Admin Management',
  users: 'Users Management',
  messages: 'Contact Messages',
  userdetail: 'User Detail',
  transactions: 'All Transactions',
  pricing: 'Pricing Management',
  services: 'Services',
  projects: 'Project Reports',
}

// ── AdminDashboard (page shell) ───────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate()
  const admin       = JSON.parse(localStorage.getItem('user') || 'null')
  const token       = localStorage.getItem('token')
  const isSuperAdmin = admin?.role === 'super_admin'

  const [active, setActive] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Shared data state
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [search, setSearch] = useState('')
  const [messages, setMessages] = useState([])
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [txTotal, setTxTotal] = useState(0)
  const [loadingTx, setLoadingTx] = useState(false)
  const [projects, setProjects] = useState([])
  const [loadingProjects, setLoadingProjects] = useState(false)
  const [pricing, setPricing] = useState(null)
  const [loadingPricing, setLoadingPricing] = useState(false)
  const [services, setServices] = useState([])
  const [loadingServices, setLoadingServices] = useState(false)
  const [admins, setAdmins] = useState([])
  const [loadingAdmins, setLoadingAdmins] = useState(false)

  // Guard: must be admin or super_admin
  useEffect(() => {
    if (!admin || (admin.role !== 'admin' && admin.role !== 'super_admin')) navigate('/')
  }, [])

  // Load stats on mount
  useEffect(() => {
    fetch(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(d => setStats(d)).catch(() => { })
  }, [])

  // Load tab data when tab changes
  useEffect(() => {
    if (active === 'users') {
      setLoadingUsers(true)
      fetch(`${API}/admin/users`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json()).then(d => setUsers(d.users || [])).catch(() => { })
        .finally(() => setLoadingUsers(false))
    }
    if (active === 'messages') {
      setLoadingMessages(true)
      fetch(`${API}/contact`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json()).then(d => setMessages(d.messages || [])).catch(() => { })
        .finally(() => setLoadingMessages(false))
    }
    if (active === 'transactions') {
      setLoadingTx(true)
      fetch(`${API}/admin/transactions`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(d => { setTransactions(d.transactions || []); setTxTotal(d.total || 0) })
        .catch(() => { })
        .finally(() => setLoadingTx(false))
    }
    if (active === 'projects') {
      setLoadingProjects(true)
      fetch(`${API}/admin/projects`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json()).then(d => setProjects(d.reports || [])).catch(() => { })
        .finally(() => setLoadingProjects(false))
    }
    if (active === 'pricing') {
      setLoadingPricing(true)
      fetch(`${API}/admin/pricing?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
      })
        .then(r => r.json()).then(d => setPricing(d.pricing || null)).catch(() => { })
        .finally(() => setLoadingPricing(false))
    }
    if (active === 'services') {
      setLoadingServices(true)
      fetch(`${API}/services/all`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json()).then(d => setServices(d.services || [])).catch(() => { })
        .finally(() => setLoadingServices(false))
    }
    if (active === 'admins' && isSuperAdmin) {
      setLoadingAdmins(true)
      fetch(`${API}/super-admin/admins`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json()).then(d => setAdmins(d.admins || [])).catch(() => { })
        .finally(() => setLoadingAdmins(false))
    }
  }, [active])

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  const handleNavClick = (id) => { setActive(id); setSidebarOpen(false) }

  const toggleUser = async (id) => {
    const res = await fetch(`${API}/admin/users/${id}/toggle`, {
      method: 'PATCH', headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    setUsers(u => u.map(x => x.id === id ? { ...x, isActive: data.user.isActive } : x))
  }

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return
    await fetch(`${API}/admin/users/${id}`, {
      method: 'DELETE', headers: { Authorization: `Bearer ${token}` },
    })
    setUsers(u => u.filter(x => x.id !== id))
  }

  const viewUser = (id) => { setSelectedUserId(id); setActive('userdetail') }
  const goBack = () => { setSelectedUserId(null); setActive('users') }

  const deleteMessage = async (id) => {
    if (!window.confirm('Delete this message?')) return
    await fetch(`${API}/contact/${id}`, {
      method: 'DELETE', headers: { Authorization: `Bearer ${token}` },
    })
    setMessages(m => m.filter(x => x.id !== id))
  }

  const markMessage = async (id, status) => {
    await fetch(`${API}/contact/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    setMessages(m => m.map(x => x.id === id ? { ...x, status } : x))
  }

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-100 flex">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <AdminSidebar
        admin={admin}
        active={active}
        sidebarOpen={sidebarOpen}
        onNavClick={handleNavClick}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
        isSuperAdmin={isSuperAdmin}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 md:ml-64">

        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden text-slate-500 hover:text-slate-800">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div>
              <h1 className="text-slate-800 font-bold text-lg">
                {TAB_TITLES[active] ?? 'Admin Panel'}
              </h1>
              <p className="text-slate-400 text-xs mt-0.5">Fyncly Admin Panel</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
            System Online
          </div>
        </header>

        {/* Tab content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {active === 'overview' && <OverviewTab stats={stats} setActive={setActive} token={token} />}

          {active === 'users' && (
            <UsersTab
              users={filteredUsers} loading={loadingUsers}
              search={search} setSearch={setSearch}
              onToggle={toggleUser} onDelete={deleteUser} onView={viewUser}
            />
          )}

          {active === 'userdetail' && selectedUserId && (
            <UserDetailTab userId={selectedUserId} token={token} onBack={goBack} />
          )}

          {active === 'projects' && (
            <ProjectsTab
              projects={projects} loading={loadingProjects} token={token}
              onDelete={id => setProjects(p => p.filter(r => r.id !== id))}
            />
          )}

          {active === 'messages' && (
            <MessagesTab
              messages={messages} loading={loadingMessages}
              onDelete={deleteMessage} onMark={markMessage}
            />
          )}

          {active === 'transactions' && (
            <TransactionsTab transactions={transactions} total={txTotal} loading={loadingTx} />
          )}

          {active === 'pricing' && (
            <PricingTab pricing={pricing} loading={loadingPricing} token={token} onUpdate={setPricing} />
          )}

          {active === 'services' && (
            <ServicesTab services={services} loading={loadingServices} token={token} onUpdate={setServices} />
          )}

          {active === 'admins' && isSuperAdmin && (
            <AdminsTab admins={admins} loading={loadingAdmins} token={token} onUpdate={setAdmins} />
          )}
        </main>
      </div>
    </div>
  )
}
