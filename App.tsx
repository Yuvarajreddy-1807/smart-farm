
import React, { useState, useEffect } from 'react';
import { User, UserRole, AuthState, Notification } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import Profile from './components/Profile';
import Settings from './components/Settings';
import CustomerCare from './components/CustomerCare';
import WorkEntryForm from './components/WorkEntryForm';
import Search from './components/Search';
import NotificationCenter from './components/NotificationCenter';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({ user: null, isAuthenticated: false });
  const [currentView, setCurrentView] = useState<'dashboard' | 'profile' | 'settings' | 'help' | 'entry' | 'search'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [highlightProjectId, setHighlightProjectId] = useState<string | null>(null);
  
  useEffect(() => {
    const savedUser = localStorage.getItem('smart_farm_user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      setAuth({ user, isAuthenticated: true });
      loadNotifications(user.id);
    }
  }, []);

  const loadNotifications = (userId: string) => {
    const allNotifs = JSON.parse(localStorage.getItem('smart_farm_notifications') || '[]');
    setNotifications(allNotifs.filter((n: Notification) => n.userId === userId));
  };

  const addNotification = (notif: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotif: Notification = {
      ...notif,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      read: false
    };
    const allNotifs = JSON.parse(localStorage.getItem('smart_farm_notifications') || '[]');
    const updated = [newNotif, ...allNotifs];
    localStorage.setItem('smart_farm_notifications', JSON.stringify(updated));
    if (auth.user && notif.userId === auth.user.id) {
      setNotifications(prev => [newNotif, ...prev]);
    }
  };

  const handleLogin = (user: User) => {
    localStorage.setItem('smart_farm_user', JSON.stringify(user));
    setAuth({ user, isAuthenticated: true });
    loadNotifications(user.id);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('smart_farm_user');
    setAuth({ user: null, isAuthenticated: false });
    setIsSidebarOpen(false);
  };

  const updateProfile = (updatedUser: User) => {
    localStorage.setItem('smart_farm_user', JSON.stringify(updatedUser));
    setAuth({ user: updatedUser, isAuthenticated: true });
  };

  const handleNotificationClick = (notif: Notification) => {
    const allNotifs = JSON.parse(localStorage.getItem('smart_farm_notifications') || '[]');
    const updated = allNotifs.map((n: Notification) => n.id === notif.id ? { ...n, read: true } : n);
    localStorage.setItem('smart_farm_notifications', JSON.stringify(updated));
    setNotifications(updated.filter((n: Notification) => n.userId === auth.user?.id));
    
    if (notif.type === 'VERIFICATION' || notif.type === 'PAYMENT') {
      setHighlightProjectId(notif.data?.projectId);
      setCurrentView('dashboard');
    }
    setIsNotifOpen(false);
  };

  if (!auth.isAuthenticated) {
    return <Login onLogin={handleLogin} onAddNotification={addNotification} />;
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-emerald-700 text-white p-4 flex items-center justify-between sticky top-0 z-50 shadow-md">
        <button onClick={() => setIsSidebarOpen(true)} className="p-2 hover:bg-emerald-600 rounded-lg transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">Smart Farm</h1>
        <button onClick={() => setIsNotifOpen(true)} className="relative p-2 hover:bg-emerald-600 rounded-lg transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-black w-4 h-4 flex items-center justify-center rounded-full border-2 border-emerald-700 animate-in zoom-in">
              {unreadCount}
            </span>
          )}
        </button>
      </header>

      <main className="flex-1 p-4 pb-24 max-w-lg mx-auto w-full">
        {currentView === 'dashboard' && <Dashboard user={auth.user!} onNavigate={setCurrentView} highlightProjectId={highlightProjectId} clearHighlight={() => setHighlightProjectId(null)} />}
        {currentView === 'profile' && <Profile user={auth.user!} onUpdate={updateProfile} />}
        {currentView === 'settings' && <Settings user={auth.user!} onUpdate={updateProfile} onAddNotification={addNotification} />}
        {currentView === 'help' && <CustomerCare />}
        {currentView === 'entry' && <WorkEntryForm user={auth.user!} onComplete={() => setCurrentView('dashboard')} onAddNotification={addNotification} />}
        {currentView === 'search' && <Search user={auth.user!} />}
      </main>

      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        onNavigate={(view) => { setCurrentView(view); setIsSidebarOpen(false); }}
        onLogout={handleLogout}
        user={auth.user!}
      />

      <NotificationCenter 
        isOpen={isNotifOpen}
        onClose={() => setIsNotifOpen(false)}
        notifications={notifications}
        onNotifClick={handleNotificationClick}
      />

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around items-center p-3 text-slate-500 shadow-xl lg:max-w-md lg:mx-auto z-40 rounded-t-[2.5rem]">
        <button onClick={() => setCurrentView('dashboard')} className={`flex flex-col items-center transition-all ${currentView === 'dashboard' ? 'text-emerald-700 font-black scale-110' : 'opacity-60'}`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" strokeWidth={2.5} /></svg>
          <span className="text-[10px] mt-1 uppercase tracking-tighter">Home</span>
        </button>

        <button 
          onClick={() => setCurrentView('search')} 
          className={`flex flex-col items-center justify-center -mt-10 w-16 h-16 rounded-full shadow-2xl transition-all border-4 border-slate-50 ${currentView === 'search' ? 'bg-emerald-600 text-white scale-110 rotate-12' : 'bg-white text-emerald-700'}`}
        >
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeWidth={3} /></svg>
        </button>

        <button onClick={() => setCurrentView('profile')} className={`flex flex-col items-center transition-all ${currentView === 'profile' ? 'text-emerald-700 font-black scale-110' : 'opacity-60'}`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeWidth={2.5} /></svg>
          <span className="text-[10px] mt-1 uppercase tracking-tighter">Me</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
