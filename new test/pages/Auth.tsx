import React, { useState } from 'react';
import { authService } from '../services/mockBackend';
import { User } from '../types';
import Button from '../components/Button';
import { MapPin, Phone, User as UserIcon, Calendar, Mail, X } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

const GoogleIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  
  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [age, setAge] = useState('');
  
  // Google Auth State
  const [showGoogleInput, setShowGoogleInput] = useState(false);
  const [googleEmailInput, setGoogleEmailInput] = useState('');
  const [pendingGoogleEmail, setPendingGoogleEmail] = useState('');
  const [googleError, setGoogleError] = useState('');

  const handleGoogleClick = () => {
    setShowGoogleInput(true);
    setGoogleEmailInput('');
    setGoogleError('');
  };

  const handleGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGoogleError('');

    if (!googleEmailInput.includes('@')) {
      setGoogleError("Please enter a valid email address.");
      return;
    }

    // Simulate API lookup
    const existingUser = authService.findByEmail(googleEmailInput);

    if (existingUser) {
      setShowGoogleInput(false);
      onLogin(existingUser);
    } else {
      // New Google User
      setShowGoogleInput(false);
      setPendingGoogleEmail(googleEmailInput);
      setEmail(googleEmailInput);
      setName("Google User"); // Placeholder name
      setIsRegister(true);
      setError("Welcome! Please complete your profile to finish signing up with Gmail.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isRegister) {
      if (!name || !phone || !address || !age) {
        setError("Please fill in all fields.");
        return;
      }
      const newUser = authService.register({
        name,
        phone,
        address,
        age: parseInt(age),
        email: pendingGoogleEmail || email || undefined
      });
      onLogin(newUser);
    } else {
      // Simple login using Name + Phone (Legacy/Standard)
      if (!name || !phone) {
        setError("Please enter your name and phone number.");
        return;
      }
      const user = authService.login(name, phone);
      if (user) {
        onLogin(user);
      } else {
        // Try looking up by email in case they are trying to login normally with an email they registered
        const userByEmail = authService.findByEmail(name); // Assuming they might type email in name field? No, strict separation for now.
        if (userByEmail) {
           setError("For email login, please use the 'Continue with Gmail' button.");
        } else {
           setError("User not found. Please register first or use Google Login.");
        }
      }
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-12">
      
      {/* Google Login Simulation Modal */}
      {showGoogleInput && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-[400px] overflow-hidden relative">
            <button 
                onClick={() => setShowGoogleInput(false)}
                className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full text-gray-500"
            >
                <X className="w-5 h-5" />
            </button>

            <div className="p-8 pb-6 flex flex-col items-center">
                <GoogleIcon className="w-12 h-12 mb-4" />
                <h2 className="text-2xl font-medium text-gray-900">Sign in</h2>
                <p className="text-base text-gray-900 mt-2">to continue to MiriCare</p>
            </div>
            
            <form onSubmit={handleGoogleSubmit} className="px-8 pb-10">
                <div className="mb-10">
                     <div className={`relative border rounded px-3 py-3 ${googleError ? 'border-red-500' : 'border-gray-300 focus-within:border-blue-600 focus-within:ring-1 focus-within:ring-blue-600'}`}>
                        <input 
                            type="email"
                            className="w-full outline-none text-base text-gray-900 bg-transparent placeholder-transparent peer pt-1"
                            id="googleEmail"
                            value={googleEmailInput}
                            onChange={(e) => setGoogleEmailInput(e.target.value)}
                            placeholder="Email or phone"
                            autoFocus
                        />
                        <label 
                            htmlFor="googleEmail"
                            className="absolute left-3 top-2 text-xs text-gray-600 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:top-3.5 peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-blue-600 bg-white px-1 -ml-1 pointer-events-none"
                        >
                            Email or phone
                        </label>
                     </div>
                     {googleError && <p className="text-red-600 text-xs mt-1.5 flex items-center gap-1"><span className="text-sm">!</span> {googleError}</p>}
                     <a href="#" className="text-blue-600 text-sm font-medium mt-2.5 inline-block hover:bg-blue-50 px-1 -ml-1 rounded">Forgot email?</a>
                </div>

                <div className="text-sm text-gray-600 mb-10 leading-relaxed">
                    Not your computer? Use Guest mode to sign in privately. <a href="#" className="text-blue-600 font-medium whitespace-nowrap">Learn more</a>
                </div>

                <div className="flex justify-between items-center">
                    <button type="button" onClick={() => setShowGoogleInput(false)} className="text-blue-600 font-medium text-sm hover:bg-blue-50 px-4 py-2 rounded">Create account</button>
                    <button type="submit" className="bg-blue-600 text-white font-medium text-sm px-6 py-2 rounded hover:bg-blue-700 shadow-sm transition-colors">Next</button>
                </div>
            </form>
          </div>
        </div>
      )}

      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            {isRegister ? (pendingGoogleEmail ? "Complete Profile" : "Join MiriCare") : "Welcome Back"}
          </h2>
          <p className="text-gray-500 mt-2 text-sm">
            {isRegister 
              ? "Connect with your community to give or receive help." 
              : "Sign in to access your account."}
          </p>
        </div>

        {/* Google Login Button */}
        {!pendingGoogleEmail && (
          <>
            <button
              type="button"
              onClick={handleGoogleClick}
              className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2.5 px-4 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-gray-200"
            >
              <GoogleIcon className="w-5 h-5" />
              <span>Continue with Gmail</span>
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with phone</span>
              </div>
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Full Name</label>
            <div className="relative">
              <UserIcon className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter your name"
                readOnly={!!pendingGoogleEmail} // Lock name if from Google initially, user can edit profile later
              />
            </div>
          </div>

          {/* Show Email field if coming from Google (Read Only) or Standard Register (Editable) */}
          {(pendingGoogleEmail || isRegister) && (
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Email</label>
              <div className="relative">
                <Mail className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
                <input 
                  type="email" 
                  value={pendingGoogleEmail || email}
                  onChange={(e) => !pendingGoogleEmail && setEmail(e.target.value)}
                  readOnly={!!pendingGoogleEmail}
                  placeholder="Optional email address"
                  className={`w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${pendingGoogleEmail ? 'text-gray-500 cursor-not-allowed bg-gray-100' : ''}`}
                />
              </div>
            </div>
          )}

          {!pendingGoogleEmail && (
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g. 012-3456789"
                />
              </div>
            </div>
          )}
          
          {/* If pending Google email, we still need Phone for the app's logic (contacting donors) */}
          {pendingGoogleEmail && (
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Required for coordination"
                />
              </div>
            </div>
          )}

          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Age</label>
                <div className="relative">
                  <Calendar className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
                  <input 
                    type="number" 
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Your age"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Home Address</label>
                <div className="relative">
                  <MapPin className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
                  <textarea 
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[80px]"
                    placeholder="Full address for delivery"
                  />
                </div>
              </div>
            </>
          )}

          {error && <p className={`${pendingGoogleEmail ? 'text-primary-600 bg-primary-50 p-2 rounded' : 'text-red-500'} text-sm text-center`}>{error}</p>}

          <Button type="submit" fullWidth>
            {isRegister ? "Create Account" : "Sign In"}
          </Button>
        </form>

        {!pendingGoogleEmail && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              {isRegister ? "Already have an account?" : "New to MiriCare?"}
              <button 
                onClick={() => setIsRegister(!isRegister)}
                className="ml-1 text-primary-600 font-semibold hover:underline"
              >
                {isRegister ? "Login" : "Register"}
              </button>
            </p>
          </div>
        )}
        
        {pendingGoogleEmail && (
           <div className="mt-4 text-center">
            <button 
              onClick={() => {
                setPendingGoogleEmail('');
                setIsRegister(false);
                setName('');
                setError('');
                setEmail('');
              }}
              className="text-xs text-gray-400 hover:text-gray-600 underline"
            >
              Cancel and go back
            </button>
           </div>
        )}
      </div>
    </div>
  );
};

export default Auth;