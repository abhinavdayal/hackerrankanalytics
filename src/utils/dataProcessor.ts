import { RawParticipant, ConsolidatedParticipant } from '../types';

export function consolidateData(allFiles: RawParticipant[][]): ConsolidatedParticipant[] {
  const participantMap = new Map<string, ConsolidatedParticipant>();

  allFiles.forEach(fileData => {
    fileData.forEach(participant => {
      const username = participant.hackerrank_username;
      
      if (participantMap.has(username)) {
        const existing = participantMap.get(username)!;
        
        // Aggregate data
        existing.total_contests += 1;
        existing.total_questions += participant.total_questions;
        existing.total_solved += participant.questions_solved;
        existing.total_medium += participant.medium || 0;
        existing.total_easy += participant.easy || 0;
        existing.total_student_score += participant.student_score;
        existing.total_actual_score += participant.actual_score;
        existing.total_time_taken += participant.time_taken;
        existing.best_rank = Math.min(existing.best_rank, participant.rank);
        
        // Update personal info if available (not NA)
        if (participant.name && participant.name !== 'NA') {
          existing.name = participant.name;
        }
        if (participant.email && participant.email !== 'NA') {
          existing.email = participant.email;
        }
        if (participant.phone && participant.phone !== 'NA') {
          existing.phone = participant.phone;
        }
      } else {
        // Create new entry
        participantMap.set(username, {
          hackerrank_username: username,
          name: participant.name === 'NA' ? '' : participant.name,
          email: participant.email === 'NA' ? '' : participant.email,
          phone: participant.phone === 'NA' ? '' : participant.phone,
          total_contests: 1,
          total_questions: participant.total_questions,
          total_solved: participant.questions_solved,
          total_medium: participant.medium || 0,
          total_easy: participant.easy || 0,
          total_student_score: participant.student_score,
          total_actual_score: participant.actual_score,
          total_time_taken: participant.time_taken,
          avg_score_percentage: 0,
          best_rank: participant.rank,
          avg_time_per_problem: 0,
        });
      }
    });
  });

  // Calculate derived metrics
  const consolidated = Array.from(participantMap.values()).map(participant => ({
    ...participant,
    avg_score_percentage: participant.total_actual_score > 0 
      ? (participant.total_student_score / participant.total_actual_score) * 100 
      : 0,
    avg_time_per_problem: participant.total_solved > 0 
      ? participant.total_time_taken / participant.total_solved 
      : 0,
  }));

  return consolidated.sort((a, b) => b.total_student_score - a.total_student_score);
}

export function parseCSVData(csvText: string): RawParticipant[] {
  const lines = csvText.trim().split('\n');
  const headers = lines[0].split(',');
  
  return lines.slice(1).map(line => {
    const values = line.split(',');
    return {
      name: values[0] || '',
      email: values[1] || '',
      phone: values[2] || '',
      hackerrank_username: values[3] || '',
      total_questions: parseInt(values[4]) || 0,
      questions_solved: parseInt(values[5]) || 0,
      medium: parseInt(values[6]) || 0,
      easy: 0, // CSV doesn't have easy column, defaulting to 0
      student_score: parseFloat(values[7]) || 0,
      actual_score: parseInt(values[8]) || 0,
      time_taken: parseInt(values[9]) || 0,
      rank: parseInt(values[10]) || 0,
    };
  });
}

export function exportToCSV(data: ConsolidatedParticipant[], selectedColumns: string[]): string {
  const headers = selectedColumns.join(',');
  const rows = data.map(participant => 
    selectedColumns.map(col => {
      const value = participant[col as keyof ConsolidatedParticipant];
      return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
    }).join(',')
  );
  
  return [headers, ...rows].join('\n');
}