import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { User } from './types';
import { authService } from './services/mockBackend';
import Navbar from './components/Navbar';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';

// Define layout inside App to access navigation hooks
const AppContent = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for persisted session
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    navigate('/dashboard');
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    navigate('/');
  };

  const handleNavigate = (page: string) => {
    if (page === 'home') navigate('/');
    else if (page === 'profile') navigate('/profile'); // Placeholder for profile
    else if (page === 'auth') navigate('/auth');
    else navigate('/dashboard');
  };

  if (loading) {
    return <div className="h-screen flex items-center justify-center text-primary-600">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-900">
      <Navbar user={user} onLogout={handleLogout} onNavigate={handleNavigate} />
      
      <Routes>
        <Route path="/" element={
          user ? <Navigate to="/dashboard" /> : (
            <div className="max-w-4xl mx-auto px-4 py-16 text-center">
              <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 mb-6 tracking-tight">
                Miri<span className="text-primary-600">Care</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                A community platform for Miri citizens. Share resources, help neighbors, and build a stronger community together.
              </p>
              <p className="text-sm text-gray-500 mb-8 bg-yellow-50 inline-block px-4 py-2 rounded-lg border border-yellow-100">
                ⚠️ Note: This platform is for goods donation only. Money requests are not allowed.
              </p>
              <div className="flex justify-center">
                <button 
                  onClick={() => navigate('/auth')}
                  className="bg-primary-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-primary-700 transition shadow-lg shadow-primary-500/30"
                >
                  Get Started
                </button>
              </div>
              
              {/* Feature Grid */}
              <div className="grid md:grid-cols-3 gap-8 mt-20 text-left">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 text-2xl">🤝</div>
                  <h3 className="font-bold text-lg mb-2">Request Help</h3>
                  <p className="text-gray-600 text-sm">Need food, clothes, or books? Post a request easily.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 text-2xl">🎁</div>
                  <h3 className="font-bold text-lg mb-2">Give Back</h3>
                  <p className="text-gray-600 text-sm">Browse requests from your neighbors and offer assistance.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 text-2xl">⭐</div>
                  <h3 className="font-bold text-lg mb-2">Earn Points</h3>
                  <p className="text-gray-600 text-sm">Get recognized for your generosity with community points.</p>
                </div>
              </div>
            </div>
          )
        } />
        
        <Route path="/auth" element={
          user ? <Navigate to="/dashboard" /> : <Auth onLogin={handleLogin} />
        } />
        
        <Route path="/dashboard" element={
          user ? <Dashboard user={user} /> : <Navigate to="/auth" />
        } />

        <Route path="/profile" element={
             user ? (
                <div className="max-w-2xl mx-auto px-4 py-12">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
                        <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                             <span className="text-3xl font-bold text-primary-600">{user.name.charAt(0)}</span>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
                        <p className="text-gray-500 mb-6">{user.address}</p>
                        
                        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-100 to-yellow-50 px-6 py-3 rounded-xl border border-yellow-200">
                            <span className="text-2xl">🏆</span>
                            <div>
                                <p className="text-xs text-yellow-800 font-bold uppercase tracking-wide">Community Points</p>
                                <p className="text-2xl font-black text-yellow-900">{user.points}</p>
                            </div>
                        </div>

                        <div className="mt-8 pt-8 border-t border-gray-100 text-left">
                            <h3 className="font-bold text-gray-900 mb-4">Your Info</h3>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-gray-500">Phone</p>
                                    <p className="font-medium">{user.phone}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500">Age</p>
                                    <p className="font-medium">{user.age}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
             ) : <Navigate to="/auth" />
        } />
      </Routes>
    </div>
  );
}

const App = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;