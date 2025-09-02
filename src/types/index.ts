export interface RawParticipant {
  name: string;
  email: string;
  phone: string;
  hackerrank_username: string;
  total_questions: number;
  questions_solved: number;
  medium: number;
  easy: number;
  student_score: number;
  actual_score: number;
  time_taken: number;
  rank: number;
}

export interface ConsolidatedParticipant {
  hackerrank_username: string;
  name: string;
  email: string;
  phone: string;
  total_contests: number;
  total_questions: number;
  total_solved: number;
  total_medium: number;
  total_easy: number;
  total_student_score: number;
  total_actual_score: number;
  total_time_taken: number;
  avg_score_percentage: number;
  best_rank: number;
  avg_time_per_problem: number;
}

export interface Session {
  id: string;
  name: string;
  created_at: string;
  user_id: string;
  file_count: number;
}

export interface UploadedFile {
  id: string;
  session_id: string;
  filename: string;
  data: RawParticipant[];
  uploaded_at: string;
}

export interface FilterOptions {
  minScore?: number;
  maxScore?: number;
  minContests?: number;
  maxContests?: number;
  minSolved?: number;
  maxSolved?: number;
  minTimePerProblem?: number;
  maxTimePerProblem?: number;
  searchUsername?: string;
}

export interface ExportColumn {
  key: keyof ConsolidatedParticipant;
  label: string;
  selected: boolean;
}