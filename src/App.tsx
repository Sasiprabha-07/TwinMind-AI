import React, { useState, useEffect } from 'react';
import {
  Brain,
  User,
  GraduationCap,
  BookOpen,
  Sparkles,
  Clock,
  Calendar,
  TrendingUp,
  CheckCircle,
  MessageSquare,
  Plus,
  Trash2,
  LogOut,
  ChevronRight,
  AlertCircle,
  Check,
  RotateCcw,
  Code,
  Bell,
  Award,
  Zap,
  Flame,
  FileText,
  Database,
  Users
} from 'lucide-react';

import DBConfigModal from './components/DBConfigModal';
import ExamReadinessView from './components/ExamReadinessView';
import WeeklyReportView from './components/WeeklyReportView';
import MoodAnalyzerView from './components/MoodAnalyzerView';
import CareerRoadmapView from './components/CareerRoadmapView';
import DailyChallengeView from './components/DailyChallengeView';
import LearningResourcesView from './components/LearningResourcesView';

// Interfaces matching backend models
interface UserSession {
  user_id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
}

interface StudentProfile {
  profile_id: string;
  user_id: string;
  department: string;
  semester: number;
  attendance: number;
  cgpa: number;
  weak_subject: string;
  strong_subject: string;
  learning_goal: string;
  preferred_study_time: string;
}

interface ChatMessage {
  chat_id: string;
  user_id: string;
  question: string;
  response: string;
  created_at: string;
}

interface StudyPlan {
  plan_id: string;
  user_id: string;
  task: string;
  priority: 'High' | 'Medium' | 'Low';
  deadline: string;
  status: 'Pending' | 'Completed';
}

interface ProgressItem {
  progress_id: string;
  user_id: string;
  subject: string;
  completion_percentage: number;
  updated_at: string;
}

interface Student {
  id: number;
  name: string;
  email: string;
  department: string;
  year: number;
  career_goal: string;
  created_at: string;
}

export default function App() {
  // Student selection and directory states
  const [studentsList, setStudentsList] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddingStudent, setIsAddingStudent] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');
  const [newStudentDept, setNewStudentDept] = useState('');
  const [newStudentYear, setNewStudentYear] = useState(1);
  const [newStudentGoal, setNewStudentGoal] = useState('');
  const [addStudentError, setAddStudentError] = useState('');

  // Authentication states
  const [systemUser, setSystemUser] = useState<UserSession | null>(() => {
    try {
      const stored = localStorage.getItem('twinmind_system_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState<UserSession | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState('');

  // App functional states
  const [currentTab, setCurrentTab] = useState<
    'dashboard' | 'chat' | 'planner' | 'profile' | 'memory' |
    'exam_readiness' | 'weekly_report' | 'mood_analyzer' |
    'career_roadmap' | 'daily_challenge' | 'learning_resources'
  >('dashboard');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [studyPlans, setStudyPlans] = useState<StudyPlan[]>([]);
  const [progressList, setProgressList] = useState<ProgressItem[]>([]);

  // Advanced AI Modules states
  const [examReadinessList, setExamReadinessList] = useState<any[]>([]);
  const [reportsList, setReportsList] = useState<any[]>([]);
  const [moodLogs, setMoodLogs] = useState<any[]>([]);
  const [roadmapsList, setRoadmapsList] = useState<any[]>([]);
  const [challengesList, setChallengesList] = useState<any[]>([]);
  const [notificationsList, setNotificationsList] = useState<any[]>([]);
  const [learningResourcesList, setLearningResourcesList] = useState<any[]>([]);

  // Database Connection states
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);

  useEffect(() => {
    fetch('/api/db-status')
      .then(res => res.json())
      .then(data => setDbConnected(data.connected))
      .catch(() => {});
  }, [isDbModalOpen]);

  // Input states
  const [chatInput, setChatInput] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [chatError, setChatError] = useState('');

  // Study planner manual inputs
  const [newPlanTask, setNewPlanTask] = useState('');
  const [newPlanPriority, setNewPlanPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [newPlanDeadline, setNewPlanDeadline] = useState('');

  // Progress manual inputs
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectPercentage, setNewSubjectPercentage] = useState(50);

  // Profile editing fields
  const [editDept, setEditDept] = useState('');
  const [editSem, setEditSem] = useState(1);
  const [editAttendance, setEditAttendance] = useState(100);
  const [editCgpa, setEditCgpa] = useState(8.0);
  const [editWeak, setEditWeak] = useState('');
  const [editStrong, setEditStrong] = useState('');
  const [editGoal, setEditGoal] = useState('');
  const [editTime, setEditTime] = useState('Evening');

  // Interactive Prompt Engineering Preview state
  const [showPromptInspector, setShowPromptInspector] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Clear states helper
  const handleLogout = () => {
    setUser(null);
    setProfile(null);
    setChatHistory([]);
    setStudyPlans([]);
    setProgressList([]);
    setExamReadinessList([]);
    setReportsList([]);
    setMoodLogs([]);
    setRoadmapsList([]);
    setChallengesList([]);
    setNotificationsList([]);
    setLearningResourcesList([]);
    setAuthEmail('');
    setAuthPassword('');
    setAuthName('');
    setAuthError('');
  };

  // System auth wrappers
  const handleSystemLogin = (userData: UserSession) => {
    setSystemUser(userData);
    try {
      localStorage.setItem('twinmind_system_user', JSON.stringify(userData));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSystemLogout = () => {
    setSystemUser(null);
    try {
      localStorage.removeItem('twinmind_system_user');
    } catch (e) {
      console.error(e);
    }
    handleLogout(); // Clears selected student twin session
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = isRegistering ? '/api/register' : '/api/login';
    const payload = isRegistering 
      ? { name: authName, email: authEmail, password: authPassword }
      : { email: authEmail, password: authPassword };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (response.ok) {
        handleSystemLogin(data.user);
      } else {
        setAuthError(data.error || 'Authentication failed');
      }
    } catch (err) {
      setAuthError('Server error during authentication.');
    }
  };

  const handleQuickLogin = async () => {
    setAuthError('');
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'prabhasasic7@gmail.com',
          password: 'password123'
        }),
      });
      const data = await response.json();
      if (response.ok) {
        handleSystemLogin(data.user);
      } else {
        const regRes = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Prabhasasi C',
            email: 'prabhasasic7@gmail.com',
            password: 'password123'
          }),
        });
        const regData = await regRes.json();
        if (regRes.ok) {
          handleSystemLogin(regData.user);
        } else {
          setAuthError(regData.error || 'Quick Login failed');
        }
      }
    } catch (err) {
      // Offline fallback
      handleSystemLogin({
        user_id: 'demo_user',
        name: 'Prabhasasi C',
        email: 'prabhasasic7@gmail.com',
        role: 'student'
      });
    }
  };

  // Fetch students list
  const fetchStudents = async () => {
    try {
      const res = await fetch('/api/students');
      if (res.ok) {
        const data = await res.json();
        setStudentsList(data);
      }
    } catch (err) {
      console.error('Error fetching students list:', err);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleSelectStudent = (student: Student) => {
    setUser({
      user_id: String(student.id),
      name: student.name,
      email: student.email,
      role: 'student'
    });
    setCurrentTab('dashboard');
  };

  const handleAddStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddStudentError('');
    if (!newStudentName.trim()) {
      setAddStudentError('Student Name is required.');
      return;
    }

    try {
      const response = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newStudentName,
          email: newStudentEmail,
          department: newStudentDept,
          year: newStudentYear,
          career_goal: newStudentGoal,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setNewStudentName('');
        setNewStudentEmail('');
        setNewStudentDept('');
        setNewStudentYear(1);
        setNewStudentGoal('');
        setIsAddingStudent(false);
        await fetchStudents();
        handleSelectStudent(data);
      } else {
        setAddStudentError(data.error || 'Failed to create student');
      }
    } catch (err) {
      setAddStudentError('Failed to connect to backend.');
    }
  };

  const handleDeleteStudent = async (studentId: number, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}? This will erase all of their academic records, digital twin memory, chats, and plans.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/students/${studentId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        await fetchStudents();
        if (user && user.user_id === String(studentId)) {
          handleLogout();
        }
      } else {
        alert('Failed to delete student.');
      }
    } catch (err) {
      alert('Error deleting student.');
    }
  };

  // Fetch all user details once logged in
  useEffect(() => {
    if (!user) return;
    
    // Fetch profile
    fetch(`/api/profile/${user.user_id}`)
      .then(res => res.json())
      .then(data => {
        setProfile(data);
        // Pre-fill edit fields
        setEditDept(data.department);
        setEditSem(data.semester);
        setEditAttendance(data.attendance);
        setEditCgpa(data.cgpa);
        setEditWeak(data.weak_subject);
        setEditStrong(data.strong_subject);
        setEditGoal(data.learning_goal);
        setEditTime(data.preferred_study_time);
      });

    // Fetch Chats
    fetch(`/api/chat/${user.user_id}`)
      .then(res => res.json())
      .then(data => setChatHistory(data));

    // Fetch Study Plans
    fetch(`/api/plans/${user.user_id}`)
      .then(res => res.json())
      .then(data => setStudyPlans(data));

    // Fetch Progress list
    fetch(`/api/progress/${user.user_id}`)
      .then(res => res.json())
      .then(data => setProgressList(data));

    // Fetch Exam Readiness
    fetch(`/api/exam-readiness/${user.user_id}`)
      .then(res => res.json())
      .then(data => setExamReadinessList(data || []))
      .catch(() => {});

    // Fetch Weekly Reports
    fetch(`/api/weekly-report/${user.user_id}`)
      .then(res => res.json())
      .then(data => setReportsList(data || []))
      .catch(() => {});

    // Fetch Mood Logs
    fetch(`/api/mood/${user.user_id}`)
      .then(res => res.json())
      .then(data => setMoodLogs(data || []))
      .catch(() => {});

    // Fetch Career Roadmaps
    fetch(`/api/career-roadmap/${user.user_id}`)
      .then(res => res.json())
      .then(data => setRoadmapsList(data || []))
      .catch(() => {});

    // Fetch Daily Challenges
    fetch(`/api/daily-challenge/${user.user_id}`)
      .then(res => res.json())
      .then(data => setChallengesList(data || []))
      .catch(() => {});

    // Fetch Notifications
    fetch(`/api/notifications/${user.user_id}`)
      .then(res => res.json())
      .then(data => {
        setNotificationsList(data || []);
        if (!data || data.length === 0) {
          fetch('/api/notifications/generate-smart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: user.user_id }),
          })
          .then(r => r.json())
          .then(n => {
            if (n && n.id) setNotificationsList([n]);
          })
          .catch(() => {});
        }
      })
      .catch(() => {});

    // Fetch Learning Resources
    fetch(`/api/learning-resources/${user.user_id}`)
      .then(res => res.json())
      .then(data => setLearningResourcesList(data || []))
      .catch(() => {});
  }, [user]);

  // Handle Profile Update
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSavingProfile(true);

    try {
      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.user_id,
          department: editDept,
          semester: editSem,
          attendance: editAttendance,
          cgpa: editCgpa,
          weak_subject: editWeak,
          strong_subject: editStrong,
          learning_goal: editGoal,
          preferred_study_time: editTime
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setProfile(data);
        alert('Academic Profile synced successfully with your Digital Twin Memory Core!');
      }
    } catch (err) {
      alert('Error updating academic profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Chat with Twin Advisor
  const handleSendChat = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const query = customPrompt || chatInput;
    if (!query.trim() || !user || isSendingChat) return;

    setIsSendingChat(true);
    setChatError('');
    if (!customPrompt) setChatInput('');

    // Optimistically add student's message (without response yet)
    const tempChat: ChatMessage = {
      chat_id: 'temp_' + Date.now(),
      user_id: user.user_id,
      question: query,
      response: '', // loading
      created_at: new Date().toISOString()
    };
    setChatHistory(prev => [...prev, tempChat]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.user_id,
          question: query
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setChatHistory(prev => prev.map(c => c.chat_id.startsWith('temp_') ? data : c));
      } else {
        setChatError(data.message || data.error || 'Gemini processing failed');
        // Remove optimistic message if failed
        setChatHistory(prev => prev.filter(c => !c.chat_id.startsWith('temp_')));
      }
    } catch (err) {
      setChatError('Failed to communicate with TwinMind AI backend.');
      setChatHistory(prev => prev.filter(c => !c.chat_id.startsWith('temp_')));
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleClearChats = async () => {
    if (!user) return;
    if (!confirm('Are you sure you want to wipe TwinMind\'s short-term conversation memory? This is irreversible.')) return;

    try {
      const response = await fetch('/api/chat/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.user_id }),
      });
      if (response.ok) {
        setChatHistory([]);
      }
    } catch (err) {
      alert('Error clearing conversational memory.');
    }
  };

  // Study Planner actions
  const handleAddPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newPlanTask.trim()) return;

    try {
      const response = await fetch('/api/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.user_id,
          task: newPlanTask,
          priority: newPlanPriority,
          deadline: newPlanDeadline || new Date().toISOString().split('T')[0]
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setStudyPlans(prev => [...prev, data]);
        setNewPlanTask('');
        setNewPlanPriority('Medium');
        setNewPlanDeadline('');
      }
    } catch (err) {
      alert('Failed to save manual study task.');
    }
  };

  const handleTogglePlanStatus = async (planId: string, currentStatus: 'Pending' | 'Completed') => {
    const newStatus = currentStatus === 'Pending' ? 'Completed' : 'Pending';
    try {
      const response = await fetch(`/api/plans/${planId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();
      if (response.ok) {
        setStudyPlans(prev => prev.map(p => p.plan_id === planId ? data : p));
      }
    } catch (err) {
      alert('Failed to update task status.');
    }
  };

  const handleDeletePlan = async (planId: string) => {
    try {
      const response = await fetch(`/api/plans/${planId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setStudyPlans(prev => prev.filter(p => p.plan_id !== planId));
      }
    } catch (err) {
      alert('Failed to remove study task.');
    }
  };

  // AI Planner Generator
  const handleGenerateAIPlan = async () => {
    if (!user || isGeneratingPlan) return;
    setIsGeneratingPlan(true);

    try {
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.user_id }),
      });
      const data = await response.json();
      if (response.ok) {
        setStudyPlans(prev => [...prev, ...data.plans]);
        alert('TwinMind has successfully synthesized 3 smart study tasks based on your Weak Subjects & Attendance constraints, and synced them to your schedule!');
      } else {
        alert(data.message || 'AI failed to generate study tasks. Please verify your Gemini API key configuration.');
      }
    } catch (err) {
      alert('Unable to contact the study planner AI.');
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // Progress Logs
  const handleAddProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newSubjectName.trim()) return;

    try {
      const response = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.user_id,
          subject: newSubjectName,
          completion_percentage: newSubjectPercentage
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setProgressList(prev => {
          const index = prev.findIndex(p => p.subject.toLowerCase() === data.subject.toLowerCase());
          if (index > -1) {
            const copy = [...prev];
            copy[index] = data;
            return copy;
          }
          return [...prev, data];
        });
        setNewSubjectName('');
        setNewSubjectPercentage(50);
      }
    } catch (err) {
      alert('Failed to save subject progress.');
    }
  };

  const handleDeleteProgress = async (progressId: string) => {
    try {
      const response = await fetch(`/api/progress/${progressId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setProgressList(prev => prev.filter(p => p.progress_id !== progressId));
      }
    } catch (err) {
      alert('Failed to remove progress record.');
    }
  };

  // --- MODULE 6: EXAM READINESS ANALYZER ---
  const handleGenerateReadiness = async (subject: string) => {
    if (!user) throw new Error('Not logged in');
    const response = await fetch('/api/exam-readiness/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.user_id, subject }),
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Server failed to analyze readiness.');
    }
    const data = await response.json();
    setExamReadinessList(prev => [...prev, data]);
    return data;
  };

  // --- MODULE 7: WEEKLY ADVISOR REPORT ---
  const handleGenerateWeeklyReport = async () => {
    if (!user) throw new Error('Not logged in');
    const response = await fetch('/api/weekly-report/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.user_id }),
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Server failed to compile report.');
    }
    const data = await response.json();
    setReportsList(prev => [...prev, data]);
    return data;
  };

  // --- MODULE 8: MOOD & MOTIVATION ---
  const handleSaveMood = async (mood: string) => {
    if (!user) throw new Error('Not logged in');
    const response = await fetch('/api/mood', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.user_id, mood }),
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Server failed to save mood.');
    }
    const data = await response.json();
    setMoodLogs(prev => [...prev, data]);
    return data;
  };

  // --- MODULE 9: CAREER ROADMAPS ---
  const handleGenerateRoadmap = async (careerGoal: string) => {
    if (!user) throw new Error('Not logged in');
    const response = await fetch('/api/career-roadmap/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.user_id, career_goal: careerGoal }),
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Server failed to map career.');
    }
    const data = await response.json();
    setRoadmapsList(prev => [...prev, data]);
    return data;
  };

  // --- MODULE 10: DAILY CHALLENGES ---
  const handleGenerateChallenge = async (subject: string) => {
    if (!user) throw new Error('Not logged in');
    const response = await fetch('/api/daily-challenge/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.user_id, subject }),
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Server failed to create challenge.');
    }
    const data = await response.json();
    setChallengesList(prev => [...prev, data]);
    return data;
  };

  const handleScoreChallenge = async (challengeId: string, score: number) => {
    if (!user) throw new Error('Not logged in');
    const response = await fetch('/api/daily-challenge/score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challenge_id: challengeId, score }),
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Server failed to register score.');
    }
    const data = await response.json();
    setChallengesList(prev => prev.map(c => c.id === challengeId ? data : c));
    return data;
  };

  // --- MODULE 11: SMART NOTIFICATIONS ---
  const handleGenerateSmartNotification = async () => {
    if (!user) return;
    try {
      const response = await fetch('/api/notifications/generate-smart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.user_id }),
      });
      if (response.ok) {
        const data = await response.json();
        setNotificationsList(prev => [...prev, data]);
      }
    } catch (err) {
      console.error('Failed to trigger background study alert.');
    }
  };

  const handleMarkNotificationRead = async (notificationId: string) => {
    try {
      const response = await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notification_id: notificationId }),
      });
      if (response.ok) {
        const data = await response.json();
        setNotificationsList(prev => prev.map(n => n.id === notificationId ? data : n));
      }
    } catch (err) {
      console.error('Failed to mark read.');
    }
  };

  const handleClearNotifications = async () => {
    if (!user) return;
    try {
      const response = await fetch('/api/notifications/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.user_id }),
      });
      if (response.ok) {
        setNotificationsList([]);
      }
    } catch (err) {
      console.error('Failed to clear.');
    }
  };

  // --- MODULE 12: LEARNING RESOURCES ---
  const handleGenerateResources = async () => {
    if (!user) throw new Error('Not logged in');
    const response = await fetch('/api/learning-resources/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.user_id }),
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Server failed to recommend learning libraries.');
    }
    const data = await response.json();
    setLearningResourcesList(prev => {
      // Append generated items to state safely (backend returns array)
      const existingIds = new Set(prev.map(p => p.id));
      const newlyAdded = data.filter((item: any) => !existingIds.has(item.id));
      return [...prev, ...newlyAdded];
    });
    return data;
  };

  const handleDeleteResource = async (id: string) => {
    const response = await fetch(`/api/learning-resources/${id}`, {
      method: 'DELETE',
    });
    if (response.ok) {
      setLearningResourcesList(prev => prev.filter(p => p.id !== id));
    }
    return response.ok;
  };

  // Computed dashboard statistics
  const completedTasksCount = studyPlans.filter(p => p.status === 'Completed').length;
  const totalTasksCount = studyPlans.length;
  const completionPercentage = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  // Render Login/Signup page if not authenticated to system
  if (!systemUser) {
    return (
      <div id="auth-screen" className="min-h-screen bg-slate-950 flex items-center justify-center p-4 selection:bg-indigo-500 selection:text-white font-sans relative">
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20 pointer-events-none"></div>
        
        <div className="relative w-full max-w-md bg-slate-900/80 backdrop-blur-md rounded-2xl border border-slate-800/80 shadow-2xl p-8 overflow-hidden z-10">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>

          <div className="text-center mb-8 relative">
            <div className="inline-flex p-3 bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-500/20 mb-3 animate-pulse">
              <Brain className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">TwinMind AI</h1>
            <p className="text-slate-400 text-xs mt-1 max-w-[280px] mx-auto leading-relaxed">
              Academic Digital Twin & Personalized Advisor Core
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4 relative">
            {isRegistering && (
              <div>
                <label className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1.5">Full Name / Username</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Prabhasasi C"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>
            )}

            <div>
              <label className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1.5">Email Address</label>
              <input
                type="email"
                required
                placeholder="prabhasasic7@gmail.com"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1.5">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all"
              />
            </div>

            {authError && (
              <div className="p-3 bg-red-500/10 border border-red-500/25 rounded-xl flex items-start gap-2.5 text-xs text-red-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-600/15 cursor-pointer transition-all flex items-center justify-center gap-1.5"
            >
              <span>{isRegistering ? 'Sign Up (Create Account)' : 'Sign In To Advisor Hub'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 text-center space-y-4 relative">
            <button
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-indigo-400 hover:text-indigo-300 text-xs font-semibold cursor-pointer transition-colors"
            >
              {isRegistering ? 'Already have an advisor account? Log In' : "Don't have an account? Sign Up now"}
            </button>

            <div className="flex items-center justify-center gap-2">
              <span className="h-px bg-slate-800 w-full"></span>
              <span className="text-slate-500 text-[9px] uppercase font-bold tracking-widest shrink-0 font-mono">Demo Entry</span>
              <span className="h-px bg-slate-800 w-full"></span>
            </div>

            <button
              onClick={handleQuickLogin}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-bold rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/10"
            >
              <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
              <span>Quick Demo Login (Prabhasasi)</span>
            </button>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Provides immediate gated access to the Active Student Twins Directory list.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Render Student Directory page if authenticated to system but no student profile is selected yet
  if (!user || !profile) {
    const filteredStudents = studentsList.filter(s => {
      const query = searchQuery.toLowerCase();
      return (
        s.name.toLowerCase().includes(query) ||
        (s.email || '').toLowerCase().includes(query) ||
        (s.department || '').toLowerCase().includes(query) ||
        (s.career_goal || '').toLowerCase().includes(query)
      );
    });

    return (
      <div id="auth-screen" className="min-h-screen bg-slate-950 flex flex-col selection:bg-indigo-500 selection:text-white font-sans">
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-25 pointer-events-none"></div>
        
        {/* HEADER HERO AREA */}
        <div className="relative border-b border-slate-800/80 bg-slate-900/60 backdrop-blur px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-500/25 animate-pulse">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-display font-bold text-white tracking-tight flex items-center gap-2">
                TwinMind AI <span className="text-xs px-2.5 py-0.5 bg-indigo-500/15 text-indigo-400 rounded-full font-semibold">Advisor Control Hub</span>
              </h1>
              <p className="text-xs text-slate-400">Context-Aware AI Digital Twin Academic Advisor Core</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-1.5 bg-slate-900/80 border border-slate-800 rounded-xl text-xs text-slate-300 hidden md:flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
              <span>Advisor: <strong className="text-white">{systemUser.name}</strong></span>
            </div>

            <button
              onClick={() => setIsDbModalOpen(true)}
              className={`px-3 py-1.5 border rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                dbConnected
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>{dbConnected ? 'MySQL Connected' : 'Local File Persistence'}</span>
            </button>

            <button
              onClick={handleSystemLogout}
              className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Sign Out of Advisor Account"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* MAIN BODY DIRECTORY & REGISTER STUDENT PANEL */}
        <div className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
          
          {/* LEFT/MID COLUMN: STUDENT DIRECTORY LIST */}
          <div className="lg:col-span-2 space-y-6 flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-indigo-400" />
                  Active Student Twins Directory
                </h2>
                <p className="text-xs text-slate-400">Search student profiles. Click a profile to activate their AI Digital Twin.</p>
              </div>
              <span className="text-xs font-mono font-semibold px-2.5 py-1 bg-slate-900 border border-slate-800 text-slate-400 rounded-lg shrink-0">
                Total Twins: {studentsList.length}
              </span>
            </div>

            {/* SEARCH BOX */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search students by name, email, department, career goal..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-white placeholder-slate-500 rounded-xl pl-4 pr-10 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>

            {/* GRID OF STUDENT CARDS */}
            {filteredStudents.length === 0 ? (
              <div className="flex-1 bg-slate-900/30 border border-dashed border-slate-850 rounded-2xl p-12 flex flex-col items-center justify-center text-center space-y-4">
                <div className="p-4 bg-slate-900/60 rounded-full border border-slate-800">
                  <User className="w-12 h-12 text-slate-600" />
                </div>
                <div className="max-w-md space-y-1">
                  <h3 className="font-semibold text-white">No Academic Twins Found</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {searchQuery 
                      ? "No students matched your search criteria. Try typing a different name or department."
                      : "The database is currently empty. Add your first student profile using the form to deploy their Digital Twin!"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto max-h-[60vh] pr-1">
                {filteredStudents.map((stud) => (
                  <div 
                    key={stud.id} 
                    className="bg-slate-900/50 hover:bg-slate-900/85 border border-slate-800/80 hover:border-indigo-500/40 rounded-xl p-5 transition-all flex flex-col justify-between group relative"
                  >
                    <button
                      onClick={() => handleDeleteStudent(stud.id, stud.name)}
                      className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/10 text-slate-500 hover:text-red-400 rounded-lg transition-all cursor-pointer"
                      title="Delete student and all records"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="space-y-3">
                      <div>
                        <h3 className="font-bold text-white text-base leading-tight group-hover:text-indigo-400 transition-colors">{stud.name}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">{stud.email}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2 bg-slate-950/60 rounded-lg border border-slate-800/60">
                          <p className="text-[10px] text-slate-500 uppercase font-semibold">Department</p>
                          <p className="font-medium text-slate-300 mt-0.5 truncate">{stud.department}</p>
                        </div>
                        <div className="p-2 bg-slate-950/60 rounded-lg border border-slate-800/60">
                          <p className="text-[10px] text-slate-500 uppercase font-semibold">Academic Year</p>
                          <p className="font-medium text-slate-300 mt-0.5">Year {stud.year}</p>
                        </div>
                      </div>

                      <div className="p-2.5 bg-indigo-950/10 rounded-lg border border-indigo-500/10">
                        <p className="text-[10px] text-indigo-400 uppercase font-bold tracking-wider">Career Target</p>
                        <p className="text-xs text-slate-300 mt-0.5 font-medium leading-relaxed truncate">{stud.career_goal || 'Not specified'}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleSelectStudent(stud)}
                      className="mt-4 w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-md shadow-indigo-600/10 flex items-center justify-center gap-1.5 group-hover:bg-indigo-500 transition-all"
                    >
                      <span>Select & Open Dashboard</span>
                      <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: REGISTER NEW STUDENT DYNAMIC FORM */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 h-fit space-y-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-400" />
                Add Student
              </h2>
              <p className="text-xs text-slate-400">Deploy an independent Digital Twin advisor profile for a student instantly.</p>
            </div>

            <form onSubmit={handleAddStudentSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Prabhasasi"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 text-white placeholder-slate-600 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1.5">Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. prabhasasi@edu.com"
                  value={newStudentEmail}
                  onChange={(e) => setNewStudentEmail(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 text-white placeholder-slate-600 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1.5">Department</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Computer Science"
                  value={newStudentDept}
                  onChange={(e) => setNewStudentDept(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 text-white placeholder-slate-600 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1.5">Academic Year</label>
                <select
                  value={newStudentYear}
                  onChange={(e) => setNewStudentYear(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
                >
                  <option value={1}>Year 1 (Freshman)</option>
                  <option value={2}>Year 2 (Sophomore)</option>
                  <option value={3}>Year 3 (Junior)</option>
                  <option value={4}>Year 4 (Senior)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1.5">Career Goal</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Full Stack AI Engineer"
                  value={newStudentGoal}
                  onChange={(e) => setNewStudentGoal(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 text-white placeholder-slate-600 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              {addStudentError && (
                <div className="p-3 bg-red-500/10 border border-red-500/25 rounded-xl flex items-start gap-2 text-[11px] text-red-400">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{addStudentError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs cursor-pointer transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10"
              >
                <Plus className="w-4 h-4 text-white" />
                <span>Create Student Twin</span>
              </button>
            </form>
          </div>

        </div>

        {/* DB Connection Config Modal */}
        <DBConfigModal 
          isOpen={isDbModalOpen}
          onClose={() => setIsDbModalOpen(false)} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-indigo-500 selection:text-white">
      
      {/* GLOBAL NAVBAR */}
      <header id="main-header" className="bg-slate-900 border-b border-slate-800/80 sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-500/10">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xl font-display font-bold text-white tracking-tight">TwinMind AI</span>
              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Digital Twin Sync: Active
              </span>
              <button
                onClick={() => setIsDbModalOpen(true)}
                className={`px-2 py-0.5 border rounded-full text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                  dbConnected
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
                }`}
                title="Click to view database connection parameters"
              >
                <Database className="w-3 h-3" />
                <span>{dbConnected ? 'MySQL Connected' : 'Local JSON Mode'}</span>
              </button>
            </div>
            <p className="text-xs text-slate-400">Academic Digital Twin Agent Core</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-white">{user.name}</p>
            <p className="text-xs text-slate-400">{profile.department} • Sem {profile.semester}</p>
          </div>
          
          {/* NOTIFICATION BELL */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-indigo-400 rounded-xl transition-all cursor-pointer border border-slate-700/50 relative flex items-center justify-center"
              title="Smart Notifications"
            >
              <Bell className="w-4 h-4" />
              {notificationsList.filter(n => !n.is_read).length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white rounded-full text-[9px] font-black flex items-center justify-center border-2 border-slate-900 animate-pulse">
                  {notificationsList.filter(n => !n.is_read).length}
                </span>
              )}
            </button>

            {/* NOTIFICATIONS DROPDOWN PANEL */}
            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-indigo-400" />
                    <span>TwinMind Alerts</span>
                  </h4>
                  <div className="flex gap-2">
                    <button
                      onClick={handleGenerateSmartNotification}
                      className="text-[9px] font-bold text-indigo-400 hover:text-indigo-300 hover:underline cursor-pointer"
                    >
                      Trigger AI Alert
                    </button>
                    {notificationsList.length > 0 && (
                      <button
                        onClick={handleClearNotifications}
                        className="text-[9px] font-bold text-rose-400 hover:text-rose-300 hover:underline cursor-pointer"
                      >
                        Wipe All
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {notificationsList.length === 0 ? (
                    <div className="text-center py-6 text-slate-500 space-y-1">
                      <p className="text-xs font-semibold">Inbox fully clear!</p>
                      <p className="text-[10px] text-slate-600">Click "Trigger AI Alert" to let your digital twin scan your stats.</p>
                    </div>
                  ) : (
                    notificationsList.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => handleMarkNotificationRead(notif.id)}
                        className={`p-2.5 rounded-lg border transition-all cursor-pointer text-left relative flex gap-2 ${
                          notif.is_read
                            ? 'bg-slate-950/20 border-slate-900 text-slate-500'
                            : 'bg-indigo-950/10 border-indigo-500/20 text-slate-200 hover:border-indigo-500/40'
                        }`}
                      >
                        <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${notif.is_read ? 'text-slate-600' : 'text-indigo-400'}`} />
                        <div className="space-y-0.5">
                          <p className="text-[11px] leading-relaxed font-sans">{notif.message}</p>
                          <span className="text-[8px] text-slate-500 block font-mono">{new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        {!notif.is_read && (
                          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          
          <button
            onClick={handleLogout}
            className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 hover:text-indigo-400 rounded-xl transition-all cursor-pointer border border-slate-700/50 flex items-center gap-1.5 text-xs font-bold"
            title="Switch active student twin profile directory"
          >
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">Change Student</span>
          </button>

          <button
            onClick={handleSystemLogout}
            className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 hover:text-rose-400 rounded-xl transition-all cursor-pointer border border-slate-700/50 flex items-center gap-1.5 text-xs font-bold"
            title="Log Out of system advisor account"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      </header>

      {/* SUB-HEADER COMPONENT */}
      <section id="twin-status-banner" className="bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900 border-b border-slate-800/40 py-3.5 px-6 flex flex-wrap gap-y-2 items-center justify-between">
        <div className="flex items-center gap-6 text-xs text-slate-300">
          <div className="flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-400" />
            <span>CGPA: <b>{profile.cgpa}/10.0</b></span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-indigo-400" />
            <span>Weak Subject Focus: <span className="px-1.5 py-0.5 bg-rose-500/10 text-rose-400 rounded-md font-semibold">{profile.weak_subject}</span></span>
          </div>
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>Attendance Status: 
              <span className={`ml-1 font-bold ${profile.attendance < 75 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {profile.attendance}%
              </span>
            </span>
          </div>
        </div>

        {profile.attendance < 75 && (
          <div className="px-3 py-1 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center gap-1.5 text-xs text-rose-400 animate-bounce">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Warning: Attendance below criteria threshold (75%). Prioritize your classes immediately!</span>
          </div>
        )}
      </section>

      {/* MAIN LAYOUT */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-6 flex flex-col md:flex-row gap-6">
        
        {/* SIDEBAR NAVIGATION TAB SWITCHER */}
        <aside className="w-full md:w-64 shrink-0 flex flex-col gap-2">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest pl-3 mb-2">Memory Modules</p>
          <button
            onClick={() => setCurrentTab('dashboard')}
            className={`w-full text-left px-4 py-3.5 rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center gap-3 ${currentTab === 'dashboard' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 font-bold' : 'bg-slate-900/60 text-slate-300 hover:bg-slate-900 border border-slate-800/40'}`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Progress Dashboard</span>
          </button>

          <button
            onClick={() => setCurrentTab('chat')}
            className={`w-full text-left px-4 py-3.5 rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center gap-3 ${currentTab === 'chat' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 font-bold' : 'bg-slate-900/60 text-slate-300 hover:bg-slate-900 border border-slate-800/40'}`}
          >
            <MessageSquare className="w-4 h-4" />
            <div className="flex-1 flex items-center justify-between">
              <span>AI Academic Advisor</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            </div>
          </button>

          <button
            onClick={() => setCurrentTab('planner')}
            className={`w-full text-left px-4 py-3.5 rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center gap-3 ${currentTab === 'planner' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 font-bold' : 'bg-slate-900/60 text-slate-300 hover:bg-slate-900 border border-slate-800/40'}`}
          >
            <Calendar className="w-4 h-4" />
            <div className="flex-1 flex items-center justify-between">
              <span>Smart Study Planner</span>
              {studyPlans.filter(p => p.status === 'Pending').length > 0 && (
                <span className="px-1.5 py-0.5 bg-rose-500/20 text-rose-300 rounded text-[10px] font-bold">
                  {studyPlans.filter(p => p.status === 'Pending').length}
                </span>
              )}
            </div>
          </button>

          <button
            onClick={() => setCurrentTab('profile')}
            className={`w-full text-left px-4 py-3.5 rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center gap-3 ${currentTab === 'profile' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 font-bold' : 'bg-slate-900/60 text-slate-300 hover:bg-slate-900 border border-slate-800/40'}`}
          >
            <User className="w-4 h-4" />
            <span>Academic Profile</span>
          </button>

          <button
            onClick={() => setCurrentTab('memory')}
            className={`w-full text-left px-4 py-3.5 rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center gap-3 ${currentTab === 'memory' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 font-bold' : 'bg-slate-900/60 text-slate-300 hover:bg-slate-900 border border-slate-800/40'}`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Digital Twin Memory</span>
          </button>

          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest pl-3 mt-4 mb-1">Advanced AI Engines</p>

          <button
            onClick={() => setCurrentTab('exam_readiness')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-3 ${currentTab === 'exam_readiness' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 font-bold' : 'bg-slate-900/60 text-slate-300 hover:bg-slate-900 border border-slate-800/40'}`}
          >
            <GraduationCap className="w-4 h-4 text-indigo-400" />
            <span>Exam Readiness</span>
          </button>

          <button
            onClick={() => setCurrentTab('weekly_report')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-3 ${currentTab === 'weekly_report' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 font-bold' : 'bg-slate-900/60 text-slate-300 hover:bg-slate-900 border border-slate-800/40'}`}
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Weekly Advisor Report</span>
          </button>

          <button
            onClick={() => setCurrentTab('mood_analyzer')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-3 ${currentTab === 'mood_analyzer' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 font-bold' : 'bg-slate-900/60 text-slate-300 hover:bg-slate-900 border border-slate-800/40'}`}
          >
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>Mood & Motivation</span>
          </button>

          <button
            onClick={() => setCurrentTab('career_roadmap')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-3 ${currentTab === 'career_roadmap' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 font-bold' : 'bg-slate-900/60 text-slate-300 hover:bg-slate-900 border border-slate-800/40'}`}
          >
            <Award className="w-4 h-4 text-rose-400" />
            <span>Career Roadmap</span>
          </button>

          <button
            onClick={() => setCurrentTab('daily_challenge')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-3 ${currentTab === 'daily_challenge' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 font-bold' : 'bg-slate-900/60 text-slate-300 hover:bg-slate-900 border border-slate-800/40'}`}
          >
            <Flame className="w-4 h-4 text-orange-400" />
            <span>AI Daily Challenge</span>
          </button>

          <button
            onClick={() => setCurrentTab('learning_resources')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-3 ${currentTab === 'learning_resources' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 font-bold' : 'bg-slate-900/60 text-slate-300 hover:bg-slate-900 border border-slate-800/40'}`}
          >
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>Learning Resources</span>
          </button>

          <div className="mt-8 p-4 bg-slate-900/50 rounded-2xl border border-slate-800/60 space-y-3">
            <h4 className="text-xs font-semibold text-indigo-400 uppercase tracking-widest flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 fill-indigo-400" />
              Prompt Engineer Core
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Every query asked dynamically extracts academic variables to tailor responses using customized AI prompts.
            </p>
            <button
              onClick={() => setShowPromptInspector(prev => !prev)}
              className="text-indigo-400 hover:text-indigo-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Code className="w-3.5 h-3.5" />
              <span>{showPromptInspector ? 'Hide' : 'Inspect'} Prompt Template</span>
            </button>
          </div>
        </aside>

        {/* CONTAINER CONTENT COLUMN */}
        <main className="flex-1 min-w-0 bg-slate-900/40 border border-slate-800/60 rounded-2xl p-6 relative overflow-hidden flex flex-col">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

          {/* DYNAMIC PROMPT INSPECTOR FLOATING DRAWER */}
          {showPromptInspector && (
            <div className="mb-6 p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <Code className="w-4 h-4" />
                  Dynamic Prompt Engineering Matrix (Backend logic)
                </span>
                <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-300 rounded text-[10px] font-bold">Active</span>
              </div>
              <pre className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 overflow-x-auto text-[10px] text-slate-300 leading-relaxed font-mono whitespace-pre-wrap">
{`You are TwinMind AI, the student's personalized Digital Twin academic advisor.
Your goal is to act as an advanced academic tutor who knows the student thoroughly.

--- Student Digital Profile ---
Student Name: ${user.name}
Department: ${profile.department}
Semester: ${profile.semester}
Attendance Rate: ${profile.attendance}%
Current Cumulative GPA: ${profile.cgpa}/10.0
Weak Subject: ${profile.weak_subject}
Strong Subject: ${profile.strong_subject}
Primary Learning Goal: ${profile.learning_goal}
Preferred Study Hours: ${profile.preferred_study_time}

--- Chat History context window ---
[Retrieved from SQLite chat_history table: Last 4 interactions]

--- Instructions for Response ---
- Always personalize your answers using the student's context.
- Prioritize weak subjects.
- Keep response tailored, friendly, and actionable.`}
              </pre>
            </div>
          )}

          {/* TAB 1: PROGRESS DASHBOARD */}
          {currentTab === 'dashboard' && (
            <div id="dashboard-tab" className="space-y-6 flex-1 flex flex-col">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                <div>
                  <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
                    <TrendingUp className="w-6 h-6 text-indigo-400" />
                    Student Progress Dashboard
                  </h2>
                  <p className="text-slate-400 text-sm">Real-time analytical view of your Digital Twin academic standing.</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="px-3.5 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-center">
                    <p className="text-[10px] uppercase font-bold text-slate-500">CGPA</p>
                    <p className="text-lg font-bold text-indigo-400">{profile.cgpa}</p>
                  </div>
                  <div className="px-3.5 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-center">
                    <p className="text-[10px] uppercase font-bold text-slate-500">Attendance</p>
                    <p className="text-lg font-bold text-emerald-400">{profile.attendance}%</p>
                  </div>
                </div>
              </div>

              {/* STATS TILES */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900/50 p-4 border border-slate-800/60 rounded-xl flex items-center gap-4">
                  <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-lg">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs font-semibold">Study Plan Completion</p>
                    <h3 className="text-xl font-bold text-white mt-0.5">{completionPercentage}%</h3>
                    <p className="text-[10px] text-slate-500 mt-0.5">{completedTasksCount} of {totalTasksCount} completed</p>
                  </div>
                </div>

                <div className="bg-slate-900/50 p-4 border border-slate-800/60 rounded-xl flex items-center gap-4">
                  <div className="p-3 bg-amber-500/10 text-amber-400 rounded-lg">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs font-semibold">Conversation Memory</p>
                    <h3 className="text-xl font-bold text-white mt-0.5">{chatHistory.length}</h3>
                    <p className="text-[10px] text-slate-500 mt-0.5">Interaction blocks indexed</p>
                  </div>
                </div>

                <div className="bg-slate-900/50 p-4 border border-slate-800/60 rounded-xl flex items-center gap-4">
                  <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs font-semibold">Primary Focus Goal</p>
                    <h3 className="text-sm font-bold text-white mt-1 line-clamp-1">{profile.learning_goal}</h3>
                    <p className="text-[10px] text-slate-500">Targeting {profile.preferred_study_time} studies</p>
                  </div>
                </div>
              </div>

              {/* MODULE 7: PROGRESS CHARTS & SUBJECT LOGS */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 flex-1">
                {/* Progress Tracking Cards */}
                <div className="lg:col-span-3 bg-slate-900/40 border border-slate-800/60 rounded-xl p-5 flex flex-col">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-indigo-400" />
                      Subject Progress breakdown
                    </h3>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total: {progressList.length}</span>
                  </div>

                  {progressList.length === 0 ? (
                    <div className="text-center py-8 text-slate-500 space-y-2 flex-1 flex flex-col items-center justify-center">
                      <GraduationCap className="w-12 h-12 text-slate-700" />
                      <p className="text-xs">No subject progress tracked yet. Add below!</p>
                    </div>
                  ) : (
                    <div className="space-y-4 flex-1 overflow-y-auto max-h-[220px] pr-1">
                      {progressList.map((item) => (
                        <div key={item.progress_id} className="group p-3 bg-slate-900/60 border border-slate-800 rounded-lg relative">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-bold text-slate-200">{item.subject}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-bold text-indigo-400">{item.completion_percentage}%</span>
                              <button
                                onClick={() => handleDeleteProgress(item.progress_id)}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 rounded transition-all cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          
                          {/* PROGRESS BAR */}
                          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${
                                item.completion_percentage >= 75 
                                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500' 
                                  : item.completion_percentage >= 40 
                                  ? 'bg-gradient-to-r from-indigo-500 to-indigo-400' 
                                  : 'bg-gradient-to-r from-rose-500 to-amber-500'
                              }`} 
                              style={{ width: `${item.completion_percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Subject Progress Form */}
                  <form onSubmit={handleAddProgress} className="border-t border-slate-800/80 pt-4 mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div className="sm:col-span-1.5">
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Add/Edit Subject</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. DBMS, Data Structures"
                        value={newSubjectName}
                        onChange={(e) => setNewSubjectName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Completion %</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={newSubjectPercentage}
                        onChange={(e) => setNewSubjectPercentage(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-3 rounded-lg shadow-md cursor-pointer transition-colors"
                    >
                      Update Progress
                    </button>
                  </form>
                </div>

                {/* Cognitive twin advice recommendation sidebar */}
                <div className="lg:col-span-2 bg-gradient-to-tr from-indigo-950/20 via-slate-900/60 to-slate-900 border border-slate-800/60 rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5 mb-2">
                      <Sparkles className="w-4 h-4 text-indigo-400 animate-spin" />
                      TwinMind Twin Recommendations
                    </h3>
                    <p className="text-sm font-semibold text-white">Focus priority action identified:</p>
                    
                    <div className="mt-4 p-3 bg-indigo-500/5 rounded-xl border border-indigo-500/10 space-y-3">
                      <div className="flex gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Your attendance in <span className="font-semibold text-white">{profile.weak_subject}</span> is {profile.attendance}%, and database record indicates a cumulative CGPA of {profile.cgpa}/10.
                        </p>
                      </div>
                      
                      <div className="border-t border-slate-800/80 pt-2 text-[11px] text-slate-400">
                        <b>AI Study Advice:</b> Spend tomorrow morning practicing your weak subject {profile.weak_subject}. Review past chats for Normalization and Join examples.
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800 flex flex-col gap-2">
                    <button
                      onClick={() => setCurrentTab('chat')}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Ask AI for Guidance</span>
                    </button>
                    <button
                      onClick={handleGenerateAIPlan}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-lg shadow-indigo-600/10 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>AI Synthesize Study Plan</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* ADVANCED AI INTELLIGENCE SUITE QUICK-LAUNCH */}
              <div className="border-t border-slate-800/80 pt-6 mt-6">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-indigo-400 flex items-center gap-1.5 mb-4">
                  <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                  TwinMind Academic Extension Suite
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  
                  {/* Card 1: Exam Readiness */}
                  <div
                    onClick={() => setCurrentTab('exam_readiness')}
                    className="p-4 bg-slate-900/55 border border-slate-800 rounded-xl hover:border-slate-700 hover:bg-slate-900 transition-all cursor-pointer flex flex-col justify-between group h-32"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                          <GraduationCap className="w-4 h-4" />
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:translate-x-1 transition-transform" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-100 mt-2">Exam Readiness</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">Determine real-time preparedness and receive subject action maps.</p>
                    </div>
                  </div>

                  {/* Card 2: Weekly Report */}
                  <div
                    onClick={() => setCurrentTab('weekly_report')}
                    className="p-4 bg-slate-900/55 border border-slate-800 rounded-xl hover:border-slate-700 hover:bg-slate-900 transition-all cursor-pointer flex flex-col justify-between group h-32"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                          <FileText className="w-4 h-4" />
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:translate-x-1 transition-transform" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-100 mt-2">Weekly Advisor Report</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">Compile and download PDF diagnostics with weak subject summaries.</p>
                    </div>
                  </div>

                  {/* Card 3: Mood Tracking */}
                  <div
                    onClick={() => setCurrentTab('mood_analyzer')}
                    className="p-4 bg-slate-900/55 border border-slate-800 rounded-xl hover:border-slate-700 hover:bg-slate-900 transition-all cursor-pointer flex flex-col justify-between group h-32"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="p-2 bg-amber-500/10 text-amber-400 rounded-lg group-hover:bg-amber-600 group-hover:text-white transition-colors animate-pulse">
                          <Sparkles className="w-4 h-4" />
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:translate-x-1 transition-transform" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-100 mt-2">Mood & Motivation</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">Log motivation cycles and generate micro-study routines.</p>
                    </div>
                  </div>

                  {/* Card 4: Career Roadmap */}
                  <div
                    onClick={() => setCurrentTab('career_roadmap')}
                    className="p-4 bg-slate-900/55 border border-slate-800 rounded-xl hover:border-slate-700 hover:bg-slate-900 transition-all cursor-pointer flex flex-col justify-between group h-32"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="p-2 bg-rose-500/10 text-rose-400 rounded-lg group-hover:bg-rose-600 group-hover:text-white transition-colors">
                          <Award className="w-4 h-4" />
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:translate-x-1 transition-transform" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-100 mt-2">AI Career Roadmap</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">Chart timeline milestones linking goals directly to your syllabus.</p>
                    </div>
                  </div>

                  {/* Card 5: Daily Challenge */}
                  <div
                    onClick={() => setCurrentTab('daily_challenge')}
                    className="p-4 bg-slate-900/55 border border-slate-800 rounded-xl hover:border-slate-700 hover:bg-slate-900 transition-all cursor-pointer flex flex-col justify-between group h-32"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="p-2 bg-orange-500/10 text-orange-400 rounded-lg group-hover:bg-orange-600 group-hover:text-white transition-colors">
                          <Flame className="w-4 h-4" />
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:translate-x-1 transition-transform" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-100 mt-2">AI Daily Challenge</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">Tackle customized daily study tasks and record cumulative score credits.</p>
                    </div>
                  </div>

                  {/* Card 6: Learning Resources */}
                  <div
                    onClick={() => setCurrentTab('learning_resources')}
                    className="p-4 bg-slate-900/55 border border-slate-800 rounded-xl hover:border-slate-700 hover:bg-slate-900 transition-all cursor-pointer flex flex-col justify-between group h-32"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="p-2 bg-cyan-500/10 text-cyan-400 rounded-lg group-hover:bg-cyan-600 group-hover:text-white transition-colors">
                          <BookOpen className="w-4 h-4" />
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:translate-x-1 transition-transform" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-100 mt-2">Learning Resources</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">Crawl educational references tailored to patch performance gaps.</p>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* TAB 2: AI ACADEMIC ADVISOR CHAT */}
          {currentTab === 'chat' && (
            <div id="chat-tab" className="space-y-4 flex-1 flex flex-col justify-between overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 shrink-0">
                <div>
                  <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
                    <Brain className="w-5 h-5 text-indigo-400" />
                    Personalized Academic Chat
                  </h2>
                  <p className="text-xs text-slate-400">Powered by Gemini 3.5 Flash. Fully synthesized profile-driven prompts.</p>
                </div>

                <button
                  onClick={handleClearChats}
                  className="px-2.5 py-1 bg-slate-900 border border-slate-800 text-[10px] uppercase font-bold text-slate-400 hover:text-red-400 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Wipe Chat Memory</span>
                </button>
              </div>

              {/* CONVERSATION WRAPPER */}
              <div className="flex-1 overflow-y-auto min-h-[250px] max-h-[400px] space-y-4 p-2 bg-slate-950/40 rounded-xl border border-slate-900 pr-1">
                {chatHistory.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 space-y-3 flex flex-col items-center justify-center h-full">
                    <MessageSquare className="w-12 h-12 text-slate-700 animate-bounce" />
                    <div>
                      <p className="text-sm font-bold text-slate-400">Initialize TwinMind Memory Core</p>
                      <p className="text-xs max-w-sm mt-1">
                        Select one of the cognitive study scenarios below or write your custom question to query your academic Twin.
                      </p>
                    </div>
                  </div>
                ) : (
                  chatHistory.map((chat) => (
                    <div key={chat.chat_id} className="space-y-2.5">
                      {/* QUESTION (STUDENT) */}
                      <div className="flex items-start justify-end gap-2.5">
                        <div className="bg-indigo-600 text-white rounded-2xl rounded-tr-none px-4 py-2.5 text-xs max-w-[80%] shadow-md">
                          <p>{chat.question}</p>
                          <span className="block text-[8px] text-indigo-200 text-right mt-1">
                            {new Date(chat.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg text-xs font-bold">
                          ME
                        </div>
                      </div>

                      {/* RESPONSE (TWIN AI) */}
                      <div className="flex items-start gap-2.5">
                        <div className="p-1.5 bg-indigo-600 text-white rounded-lg">
                          <Brain className="w-3.5 h-3.5" />
                        </div>
                        <div className="bg-slate-900 text-slate-100 border border-slate-800 rounded-2xl rounded-tl-none px-4 py-3 text-xs max-w-[85%] leading-relaxed shadow-sm">
                          {chat.response === '' ? (
                            <div className="flex items-center gap-1.5 py-1.5">
                              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
                              <span className="text-slate-400 font-medium">Digital Twin is synthesizing thoughts...</span>
                            </div>
                          ) : (
                            <div className="space-y-2 whitespace-pre-wrap select-text selection:bg-indigo-500">
                              {chat.response}
                            </div>
                          )}
                          {chat.response !== '' && (
                            <span className="block text-[8px] text-slate-500 mt-2">
                              {new Date(chat.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • TwinMind Memory Core
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {chatError && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2 text-xs text-red-400">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Gemini API Connection Required</p>
                    <p className="text-[11px] opacity-80">{chatError}</p>
                  </div>
                </div>
              )}

              {/* QUICK CHAT SUGGESTED Academic scenarios (Modules 4 specification!) */}
              <div className="space-y-1.5 shrink-0">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Suggested cognitive scenarios</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={(e) => handleSendChat(e, "What should I study today?")}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-300 hover:text-white cursor-pointer transition-all"
                    disabled={isSendingChat}
                  >
                    💡 What should I study today?
                  </button>
                  <button
                    onClick={(e) => handleSendChat(e, `Explain ${profile.weak_subject} Joins with an analogy.`)}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-300 hover:text-white cursor-pointer transition-all"
                    disabled={isSendingChat}
                  >
                    📚 Explain {profile.weak_subject} Joins
                  </button>
                  <button
                    onClick={(e) => handleSendChat(e, "Prepare a quick Study plan timetable for tonight.")}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-300 hover:text-white cursor-pointer transition-all"
                    disabled={isSendingChat}
                  >
                    📅 Prepare a study timetable
                  </button>
                  <button
                    onClick={(e) => handleSendChat(e, "Am I ready for exams? Analyze my weaknesses.")}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-300 hover:text-white cursor-pointer transition-all"
                    disabled={isSendingChat}
                  >
                    🏆 Am I ready for exams?
                  </button>
                </div>
              </div>

              {/* CHAT INPUT BAR */}
              <form onSubmit={handleSendChat} className="flex gap-2.5 items-center shrink-0 border-t border-slate-800 pt-3 mt-1">
                <input
                  type="text"
                  placeholder={`Ask TwinMind (tailors answer around CGPA ${profile.cgpa}, ${profile.weak_subject} weakness)...`}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  disabled={isSendingChat}
                />
                <button
                  type="submit"
                  disabled={isSendingChat || !chatInput.trim()}
                  className="p-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white rounded-xl shadow-lg cursor-pointer transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: SMART STUDY PLANNER */}
          {currentTab === 'planner' && (
            <div id="planner-tab" className="space-y-6 flex-1 flex flex-col overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4 shrink-0">
                <div>
                  <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-indigo-400" />
                    Smart Study Planner & Tasks
                  </h2>
                  <p className="text-xs text-slate-400">Dynamic personalized academic checklists generated from attendance metrics.</p>
                </div>

                <button
                  onClick={handleGenerateAIPlan}
                  disabled={isGeneratingPlan}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:from-slate-800 disabled:to-slate-800 text-white text-xs font-bold rounded-lg shadow-lg flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                  <span>{isGeneratingPlan ? 'AI Synthesizing...' : 'AI Auto-Generate Plan'}</span>
                </button>
              </div>

              {/* LIST OF CURRENT STUDY TASKS */}
              <div className="flex-1 overflow-y-auto max-h-[300px] space-y-2.5 p-2 bg-slate-950/40 rounded-xl border border-slate-900 pr-1">
                {studyPlans.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 space-y-2 flex flex-col items-center justify-center h-full">
                    <CheckCircle className="w-12 h-12 text-slate-700" />
                    <p className="text-xs">Your scheduler is clean! Click the AI Auto-Generate Plan button to synthesize study tasks.</p>
                  </div>
                ) : (
                  studyPlans.map((plan) => (
                    <div 
                      key={plan.plan_id} 
                      className={`flex items-center justify-between gap-4 p-3 rounded-lg border transition-all ${
                        plan.status === 'Completed' 
                          ? 'bg-slate-900/30 border-slate-800 text-slate-500 line-through' 
                          : 'bg-slate-900/60 border-slate-800 text-slate-100 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          onClick={() => handleTogglePlanStatus(plan.plan_id, plan.status)}
                          className="p-1 text-slate-500 hover:text-indigo-400 transition-colors cursor-pointer"
                        >
                          {plan.status === 'Completed' ? (
                            <CheckCircle className="w-5 h-5 text-emerald-500" />
                          ) : (
                            <div className="w-5 h-5 border-2 border-slate-600 rounded-full"></div>
                          )}
                        </button>

                        <div className="min-w-0">
                          <p className="text-xs font-medium leading-relaxed truncate">{plan.task}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                              plan.priority === 'High' 
                                ? 'bg-red-500/15 text-red-400' 
                                : plan.priority === 'Medium' 
                                ? 'bg-indigo-500/15 text-indigo-400' 
                                : 'bg-slate-500/15 text-slate-400'
                            }`}>
                              {plan.priority} Priority
                            </span>
                            <span className="text-[9px] text-slate-500 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Deadline: {plan.deadline}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeletePlan(plan.plan_id)}
                        className="p-1.5 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                        title="Delete Task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* MANUAL TASK CREATION FORM */}
              <form onSubmit={handleAddPlan} className="bg-slate-900/50 border border-slate-800/80 p-4 rounded-xl space-y-3 shrink-0">
                <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">Manual study task creation</p>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="md:col-span-2">
                    <input
                      type="text"
                      required
                      placeholder="Practice coding, study notes, etc..."
                      value={newPlanTask}
                      onChange={(e) => setNewPlanTask(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <select
                      value={newPlanPriority}
                      onChange={(e) => setNewPlanPriority(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="High">High Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="Low">Low Priority</option>
                    </select>
                  </div>
                  <div>
                    <input
                      type="date"
                      value={newPlanDeadline}
                      onChange={(e) => setNewPlanDeadline(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Study Task</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 4: ACADEMIC PROFILE EDITOR */}
          {currentTab === 'profile' && (
            <div id="profile-tab" className="space-y-6 flex-1 flex flex-col">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-indigo-400" />
                  Edit Digital Academic Profile
                </h2>
                <p className="text-xs text-slate-400">Maintain the academic dimensions and properties that feed your Digital Twin memory core.</p>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-2xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Department</label>
                    <input
                      type="text"
                      required
                      value={editDept}
                      onChange={(e) => setEditDept(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Semester</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="10"
                      value={editSem}
                      onChange={(e) => setEditSem(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Attendance Percentage (%)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      max="100"
                      value={editAttendance}
                      onChange={(e) => setEditAttendance(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">Required: {editAttendance < 75 ? <span className="text-rose-400 font-semibold">Caution: Below criteria</span> : 'Good standing'}</p>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">CGPA (Out of 10.0)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      min="0"
                      max="10"
                      value={editCgpa}
                      onChange={(e) => setEditCgpa(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Weak Subject</label>
                    <input
                      type="text"
                      required
                      value={editWeak}
                      onChange={(e) => setEditWeak(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Strong Subject</label>
                    <input
                      type="text"
                      required
                      value={editStrong}
                      onChange={(e) => setEditStrong(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Preferred Study Time Slot</label>
                    <select
                      value={editTime}
                      onChange={(e) => setEditTime(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Morning">Morning (6 AM - 12 PM)</option>
                      <option value="Afternoon">Afternoon (12 PM - 5 PM)</option>
                      <option value="Evening">Evening (5 PM - 9 PM)</option>
                      <option value="Night">Night (9 PM - 2 AM)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Primary Learning Goal</label>
                    <input
                      type="text"
                      required
                      value={editGoal}
                      onChange={(e) => setEditGoal(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-lg shadow-indigo-600/10 cursor-pointer transition-colors"
                  >
                    {isSavingProfile ? 'Saving Twin Profile...' : 'Save & Sync Digital Twin'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 5: DIGITAL TWIN MEMORY */}
          {currentTab === 'memory' && (
            <div id="memory-tab" className="space-y-6 flex-1 flex flex-col">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  TwinMind AI Cognitive Memory Map
                </h2>
                <p className="text-xs text-slate-400">Technical index showing how TwinMind aligns with your real academic performance.</p>
              </div>

              {/* BENTO GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 bg-gradient-to-tr from-indigo-950/20 via-slate-900 to-slate-900 border border-slate-800/80 rounded-2xl space-y-2">
                  <span className="text-[9px] uppercase font-bold tracking-widest text-indigo-400">Cognitive Profile</span>
                  <h3 className="text-3xl font-display font-bold text-white tracking-tight">Active</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    A mirror profile of your CGPA ({profile.cgpa}), attendance, study goals, and strengths is held in persistent memory.
                  </p>
                </div>

                <div className="p-5 bg-gradient-to-tr from-indigo-950/20 via-slate-900 to-slate-900 border border-slate-800/80 rounded-2xl space-y-2">
                  <span className="text-[9px] uppercase font-bold tracking-widest text-emerald-400">Context Memory Blocks</span>
                  <h3 className="text-3xl font-display font-bold text-white tracking-tight">{chatHistory.length}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Total Q&A conversations archived and processed to contextually reinforce future study advises.
                  </p>
                </div>

                <div className="p-5 bg-gradient-to-tr from-indigo-950/20 via-slate-900 to-slate-900 border border-slate-800/80 rounded-2xl space-y-2">
                  <span className="text-[9px] uppercase font-bold tracking-widest text-amber-400">Active Strengths</span>
                  <h3 className="text-xl font-display font-bold text-white truncate mt-1">{profile.strong_subject}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    We identify Java and structural OOP concepts as your high proficiency core, using it for comparative explanations.
                  </p>
                </div>
              </div>

              {/* Memory Data Viewer */}
              <div className="p-5 bg-slate-950/40 rounded-xl border border-slate-900 space-y-4">
                <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  TwinMemory JSON Core Dump
                </h3>
                <p className="text-xs text-slate-400">This JSON data represents your active Digital Twin memory mapping. It is retrieved and combined with prompts before querying Google Gemini.</p>
                <pre className="bg-slate-950 p-4 rounded-lg border border-slate-800 overflow-x-auto text-xs text-indigo-300 font-mono">
{JSON.stringify({
  student: {
    name: user.name,
    email: user.email,
    id: user.user_id,
  },
  twin_state: {
    status: "SYNCHRONIZED",
    last_update: new Date().toISOString(),
    retrieval_strategy: "SQL_RELATIONAL_PROMPT_ENGINEER",
  },
  cognitive_profile: profile,
  study_statistics: {
    total_plans: studyPlans.length,
    completed_plans: completedTasksCount,
    success_rate: `${completionPercentage}%`,
    weakness_mitigation_target: profile.weak_subject,
  }
}, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 6: EXAM READINESS ANALYZER */}
          {currentTab === 'exam_readiness' && (
            <ExamReadinessView
              userId={user.user_id}
              profile={profile}
              examReadinessList={examReadinessList}
              onGenerate={handleGenerateReadiness}
            />
          )}

          {/* TAB 7: AI WEEKLY ACADEMIC REPORT */}
          {currentTab === 'weekly_report' && (
            <WeeklyReportView
              userId={user.user_id}
              profile={profile}
              reportsList={reportsList}
              onGenerate={handleGenerateWeeklyReport}
            />
          )}

          {/* TAB 8: MOOD & MOTIVATION ANALYZER */}
          {currentTab === 'mood_analyzer' && (
            <MoodAnalyzerView
              userId={user.user_id}
              moodLogs={moodLogs}
              onSaveMood={handleSaveMood}
            />
          )}

          {/* TAB 9: CAREER ROADMAP GENERATOR */}
          {currentTab === 'career_roadmap' && (
            <CareerRoadmapView
              userId={user.user_id}
              profile={profile}
              roadmapsList={roadmapsList}
              onGenerate={handleGenerateRoadmap}
            />
          )}

          {/* TAB 10: AI DAILY CHALLENGE */}
          {currentTab === 'daily_challenge' && (
            <DailyChallengeView
              userId={user.user_id}
              profile={profile}
              challengesList={challengesList}
              onGenerate={handleGenerateChallenge}
              onScore={handleScoreChallenge}
            />
          )}

          {/* TAB 12: LEARNING RESOURCES */}
          {currentTab === 'learning_resources' && (
            <LearningResourcesView
              userId={user.user_id}
              profile={profile}
              resourcesList={learningResourcesList}
              onGenerate={handleGenerateResources}
              onDelete={handleDeleteResource}
            />
          )}

        </main>
      </div>

      {/* FOOTER */}
      <footer className="bg-slate-900 border-t border-slate-800/80 px-6 py-4 mt-auto text-center text-xs text-slate-500">
        <p>© 2026 TwinMind AI • Engineered for academic decision support using Google Gemini API & MySQL Relational Storage.</p>
      </footer>

      <DBConfigModal isOpen={isDbModalOpen} onClose={() => setIsDbModalOpen(false)} />
    </div>
  );
}
