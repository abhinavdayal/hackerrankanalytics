import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Session, RawParticipant, ConsolidatedParticipant, FilterOptions } from '../types';
import { consolidateData, parseCSVData } from '../utils/dataProcessor';
import FileUpload from './FileUpload';
import FilterPanel from './FilterPanel';
import LeaderboardTable from './LeaderboardTable';
import { ArrowLeft, Save } from 'lucide-react';

interface SessionAnalysisProps {
  session: Session | null;
  onBack: () => void;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  try {
    return JSON.stringify(error);
  } catch {
    return 'An unknown error occurred';
  }
}

export default function SessionAnalysis({ session, onBack }: SessionAnalysisProps) {
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [allData, setAllData] = useState<RawParticipant[][]>([]);
  const [consolidatedData, setConsolidatedData] = useState<ConsolidatedParticipant[]>([]);
  const [filteredData, setFilteredData] = useState<ConsolidatedParticipant[]>([]);
  const [filters, setFilters] = useState<FilterOptions>({});
  const [loading, setLoading] = useState(false);
  const [sessionName, setSessionName] = useState(session?.name || '');
  const [isNewSession, setIsNewSession] = useState(!session);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (session) {
      loadSessionData();
    }
  }, [session]);

  useEffect(() => {
    applyFilters();
  }, [consolidatedData, filters]);

  const loadSessionData = async () => {
    if (!session) return;
    
    setLoading(true);
    setErrorMsg(null);
    try {
      const { data, error } = await supabase
        .from('uploaded_files')
        .select('*')
        .eq('session_id', session.id)
        .order('uploaded_at');

      if (error) throw error;

      const files = data?.map(file => file.filename) || [];
      const allFileData = data?.map(file => file.data) || [];
      
      setUploadedFiles(files);
      setAllData(allFileData);
      
      if (allFileData.length > 0) {
        const consolidated = consolidateData(allFileData);
        setConsolidatedData(consolidated);
      }
    } catch (error: unknown) {
      console.error('Error loading session data:', error);
      setErrorMsg(getErrorMessage(error) || 'Failed to load session data');
    } finally {
      setLoading(false);
    }
  };

  const createSession = async (nameOverride?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const nameToUse = (nameOverride ?? sessionName).trim();
      if (!nameToUse) throw new Error('Session name is required');

      const { data, error } = await supabase
        .from('sessions')
        .insert({
          name: nameToUse,
          user_id: user.id,
          file_count: 0,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Session;
    } catch (error: unknown) {
      console.error('Error creating session:', error);
      throw error;
    }
  };

  const saveSessionName = async () => {
    if (!session || !sessionName.trim()) return;

    try {
      const { error } = await supabase
        .from('sessions')
        .update({ name: sessionName })
        .eq('id', session.id);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating session name:', error);
    }
  };

  const handleFilesSelected = async (files: File[]) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      let currentSession = session;
      
      if (isNewSession) {
        let nameToUse = sessionName.trim();
        if (!nameToUse) {
          nameToUse = `Session ${new Date().toLocaleString()}`;
          setSessionName(nameToUse);
        }
        currentSession = await createSession(nameToUse);
        setIsNewSession(false);
      }

      if (!currentSession) {
        throw new Error('No session available');
      }

      const newFileData: RawParticipant[][] = [];
      const newFilenames: string[] = [];

      for (const file of files) {
        const text = await file.text();
        const data = parseCSVData(text);
        
        // Save to database
        const { error } = await supabase
          .from('uploaded_files')
          .insert({
            session_id: currentSession.id,
            filename: file.name,
            data: data,
          });

        if (error) throw error;

        newFileData.push(data);
        newFilenames.push(file.name);
      }

      // Update file count
      const newFileCount = uploadedFiles.length + files.length;
      await supabase
        .from('sessions')
        .update({ file_count: newFileCount })
        .eq('id', currentSession.id);

      setUploadedFiles([...uploadedFiles, ...newFilenames]);
      setAllData([...allData, ...newFileData]);

      const consolidated = consolidateData([...allData, ...newFileData]);
      setConsolidatedData(consolidated);
    } catch (error: unknown) {
      console.error('Error uploading files:', error);
      setErrorMsg(getErrorMessage(error) || 'Failed to upload files');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFile = async (filename: string) => {
    if (!session) return;

    try {
      const { error } = await supabase
        .from('uploaded_files')
        .delete()
        .eq('session_id', session.id)
        .eq('filename', filename);

      if (error) throw error;

      const fileIndex = uploadedFiles.indexOf(filename);
      const newUploadedFiles = uploadedFiles.filter(f => f !== filename);
      const newAllData = allData.filter((_, index) => index !== fileIndex);

      setUploadedFiles(newUploadedFiles);
      setAllData(newAllData);

      // Update file count
      await supabase
        .from('sessions')
        .update({ file_count: newUploadedFiles.length })
        .eq('id', session.id);

      if (newAllData.length > 0) {
        const consolidated = consolidateData(newAllData);
        setConsolidatedData(consolidated);
      } else {
        setConsolidatedData([]);
      }
    } catch (error) {
      console.error('Error removing file:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...consolidatedData];

    if (filters.searchUsername) {
      filtered = filtered.filter(p => 
        p.hackerrank_username.toLowerCase().includes(filters.searchUsername!.toLowerCase()) ||
        p.name.toLowerCase().includes(filters.searchUsername!.toLowerCase())
      );
    }

    if (filters.minScore !== undefined) {
      filtered = filtered.filter(p => p.total_student_score >= filters.minScore!);
    }

    if (filters.maxScore !== undefined) {
      filtered = filtered.filter(p => p.total_student_score <= filters.maxScore!);
    }

    if (filters.minContests !== undefined) {
      filtered = filtered.filter(p => p.total_contests >= filters.minContests!);
    }

    if (filters.maxContests !== undefined) {
      filtered = filtered.filter(p => p.total_contests <= filters.maxContests!);
    }

    if (filters.minSolved !== undefined) {
      filtered = filtered.filter(p => p.total_solved >= filters.minSolved!);
    }

    if (filters.maxSolved !== undefined) {
      filtered = filtered.filter(p => p.total_solved <= filters.maxSolved!);
    }

    if (filters.maxTimePerProblem !== undefined) {
      filtered = filtered.filter(p => (p.avg_time_per_problem / 60) <= filters.maxTimePerProblem!);
    }

    setFilteredData(filtered);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            Back to Sessions
          </button>
          <div className="h-6 border-l border-gray-300" />
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={sessionName}
              onChange={(e) => setSessionName(e.target.value)}
              onBlur={saveSessionName}
              className="text-2xl font-bold text-gray-900 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-2"
              placeholder="Session Name"
            />
            {session && (
              <button
                onClick={saveSessionName}
                className="text-gray-400 hover:text-indigo-600 transition-colors"
              >
                <Save className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
          {errorMsg}
        </div>
      )}

      <FileUpload
        onFilesSelected={handleFilesSelected}
        uploadedFiles={uploadedFiles}
        onRemoveFile={handleRemoveFile}
        loading={loading}
      />

      {consolidatedData.length > 0 && (
        <>
          <FilterPanel
            filters={filters}
            onFiltersChange={setFilters}
            participantCount={consolidatedData.length}
            filteredCount={filteredData.length}
          />

          <LeaderboardTable participants={filteredData} />
        </>
      )}
    </div>
  );
}