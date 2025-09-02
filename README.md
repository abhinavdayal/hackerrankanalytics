# HackerRank Leaderboard Analyzer

A web application for analyzing and consolidating HackerRank contest leaderboards. Users can upload multiple CSV files from different contests and get a consolidated view with filtering and export capabilities.

## Features

- **User Authentication**: Secure login/signup using Supabase
- **Session Management**: Create and manage analysis sessions
- **File Upload**: Upload multiple HackerRank leaderboard CSV files
- **Data Consolidation**: Automatically consolidate data across multiple contests
- **Advanced Filtering**: Filter participants by score, contests, problems solved, etc.
- **Export**: Download filtered results as CSV
- **Responsive UI**: Modern, mobile-friendly interface

## Setup

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account and project

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd analyzer
```

2. Install dependencies:
```bash
npm install
```

3. Create environment variables:
Create a `.env.local` file in the root directory with:
```
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

4. Set up Supabase:
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to Settings > API to get your URL and anon key
   - Run the migration in `supabase/migrations/20250902051639_autumn_pine.sql`

5. Start the development server:
```bash
npm run dev
```

## CSV Format

The application expects CSV files with the following columns:
- name
- email  
- phone
- hackerrank_username
- Total number of Questions
- Questions Solved
- Medium
- Student Score
- Actual Score
- Time Taken
- rank

## Usage

1. **Sign up/Login**: Create an account or sign in
2. **Create Session**: Start a new analysis session
3. **Upload Files**: Drag and drop or select CSV files
4. **Analyze**: View consolidated leaderboard with filters
5. **Export**: Download filtered results as CSV

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Backend**: Supabase (Auth + Database)
- **CSV Processing**: PapaParse
- **Build Tool**: Vite

## Project Structure

```
src/
├── components/          # React components
├── lib/                # External library configurations
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
└── App.tsx            # Main application component
```

## Database Schema

- **sessions**: User analysis sessions
- **uploaded_files**: CSV data storage with JSONB
- **Row Level Security**: Users can only access their own data 