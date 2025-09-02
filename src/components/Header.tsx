import React from 'react';
import { supabase } from '../lib/supabase';
import { LogOut, BarChart3 } from 'lucide-react';

interface HeaderProps {
  user: any;
}

export default function Header({ user }: HeaderProps) {
  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <BarChart3 className="h-8 w-8 text-indigo-600 mr-3" />
            <h1 className="text-xl font-semibold text-gray-900">
              HackerRank Analytics
            </h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-700">
              {user?.email}
            </span>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center px-3 py-2 text-sm text-gray-700 hover:text-gray-900 transition-colors"
            >
              <LogOut className="w-4 h-4 mr-1" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}