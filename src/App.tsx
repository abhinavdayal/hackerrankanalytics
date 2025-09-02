import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { Session } from './types';
import Auth from './components/Auth';
import Header from './components/Header';
import SessionList from './components/SessionList';
import SessionAnalysis from './components/SessionAnalysis';
import ResetPassword from './components/ResetPassword';
import type { User } from '@supabase/supabase-js';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [showNewSession, setShowNewSession] = useState(false);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleAuthSuccess = () => {
    // Auth state will be updated by the listener
  };

  const handleSelectSession = (session: Session | null) => {
    setCurrentSession(session);
    setShowNewSession(false);
  };

  const handleCreateSession = () => {
    setCurrentSession(null);
    setShowNewSession(true);
  };

  const handleBackToSessions = () => {
    setCurrentSession(null);
    setShowNewSession(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isPasswordRecovery) {
    return <ResetPassword onDone={() => setIsPasswordRecovery(false)} />;
  }

  if (!user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} />
      
      {currentSession || showNewSession ? (
        <SessionAnalysis 
          session={currentSession} 
          onBack={handleBackToSessions} 
        />
      ) : (
        <SessionList 
          onSelectSession={handleSelectSession}
          onCreateSession={handleCreateSession}
        />
      )}
    </div>
  );
}

export default App;
