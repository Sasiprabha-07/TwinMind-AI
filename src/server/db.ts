import fs from 'fs';
import path from 'path';
import {
  getMySQLStatus,
  initMySQL,
  getMySQLConfig,
  saveMySQLConfig,
  migrateJSONToMySQL,
  query
} from './mysql.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Re-export MySQL helpers so server.ts can use them
export { getMySQLStatus, initMySQL, getMySQLConfig, saveMySQLConfig, migrateJSONToMySQL };

// Database schemas/types
export interface User {
  user_id: string;
  name: string;
  email: string;
  password?: string;
  role: 'student' | 'admin';
  created_at: string;
}

export interface StudentProfile {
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

export interface ChatMessage {
  chat_id: string;
  user_id: string;
  question: string;
  response: string;
  created_at: string;
}

export interface StudyPlan {
  plan_id: string;
  user_id: string;
  task: string;
  priority: 'High' | 'Medium' | 'Low';
  deadline: string;
  status: 'Pending' | 'Completed';
}

export interface ProgressItem {
  progress_id: string;
  user_id: string;
  subject: string;
  completion_percentage: number;
  updated_at: string;
}

export interface ExamReadiness {
  id: string;
  student_id: string;
  subject: string;
  readiness_score: number;
  recommendation: string;
  generated_at: string;
}

export interface WeeklyReport {
  id: string;
  student_id: string;
  report_summary: string;
  generated_at: string;
}

export interface MoodTracker {
  id: string;
  student_id: string;
  mood: 'Happy' | 'Normal' | 'Stressed' | 'Tired';
  recommendation: string;
  created_at: string;
}

export interface CareerRoadmap {
  id: string;
  student_id: string;
  career_goal: string;
  roadmap: string;
  created_at: string;
}

export interface DailyChallenge {
  id: string;
  student_id: string;
  subject: string;
  challenge_data: string;
  score: number;
  generated_at: string;
}

export interface Notification {
  id: string;
  student_id: string;
  notification: string;
  status: 'Read' | 'Unread';
  created_at: string;
}

export interface LearningResource {
  id: string;
  student_id: string;
  subject: string;
  title: string;
  resource_type: string;
  resource_link: string;
}

export interface Student {
  id: number;
  name: string;
  email: string;
  department: string;
  year: number;
  career_goal: string;
  created_at: string;
}

// File paths for JSON fallback
const PATHS = {
  students: path.join(DATA_DIR, 'students.json'),
  users: path.join(DATA_DIR, 'users.json'),
  profiles: path.join(DATA_DIR, 'profiles.json'),
  chats: path.join(DATA_DIR, 'chats.json'),
  plans: path.join(DATA_DIR, 'plans.json'),
  progress: path.join(DATA_DIR, 'progress.json'),
  examReadiness: path.join(DATA_DIR, 'exam_readiness.json'),
  weeklyReports: path.join(DATA_DIR, 'weekly_reports.json'),
  moodTracker: path.join(DATA_DIR, 'mood_tracker.json'),
  careerRoadmaps: path.join(DATA_DIR, 'career_roadmaps.json'),
  dailyChallenges: path.join(DATA_DIR, 'daily_challenges.json'),
  notifications: path.join(DATA_DIR, 'notifications.json'),
  learningResources: path.join(DATA_DIR, 'learning_resources.json'),
};

// Generic read/write helpers
function readData<T>(filePath: string, defaultData: T[]): T[] {
  try {
    if (!fs.existsSync(filePath)) {
      writeData(filePath, defaultData);
      return defaultData;
    }
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data) as T[];
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
    return defaultData;
  }
}

function writeData<T>(filePath: string, data: T[]): void {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error(`Error writing to ${filePath}:`, error);
  }
}

// Helper to check if MySQL is active
function useMySQL(): boolean {
  return getMySQLStatus().connected;
}

// Initial Seed Data for Fallback
const DEFAULT_USERS: User[] = [
  {
    user_id: 'u1',
    name: 'Prabhasasi',
    email: 'prabhasasic7@gmail.com',
    password: 'password123',
    role: 'student',
    created_at: new Date().toISOString(),
  },
  {
    user_id: 'u2',
    name: 'Test Student',
    email: 'student@test.com',
    password: 'password123',
    role: 'student',
    created_at: new Date().toISOString(),
  }
];

const DEFAULT_PROFILES: StudentProfile[] = [
  {
    profile_id: 'prof1',
    user_id: 'u1',
    department: 'Computer Science',
    semester: 6,
    attendance: 72,
    cgpa: 8.5,
    weak_subject: 'DBMS',
    strong_subject: 'Java',
    learning_goal: 'Placement Preparation',
    preferred_study_time: 'Night',
  }
];

const DEFAULT_CHATS: ChatMessage[] = [
  {
    chat_id: 'c1',
    user_id: 'u1',
    question: 'Explain SQL Joins.',
    response: 'In SQL, a **JOIN** clause is used to combine rows from two or more tables based on a related column between them.\n\nHere are the 4 main types of joins:\n1. **INNER JOIN**: Returns records that have matching values in both tables.\n2. **LEFT (OUTER) JOIN**: Returns all records from the left table, and matched records from the right. If no match is found, results are NULL.\n3. **RIGHT (OUTER) JOIN**: Returns all records from the right table, and matched records from the left.\n4. **FULL (OUTER) JOIN**: Returns all records when there is a match in either the left or right table.\n\n*Example:* `SELECT Orders.OrderID, Customers.CustomerName FROM Orders INNER JOIN Customers ON Orders.CustomerID = Customers.CustomerID;`',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    chat_id: 'c2',
    user_id: 'u1',
    question: 'Explain Database Normalization.',
    response: 'Database normalization is the process of structuring a database to reduce data redundancy and improve data integrity.\n\nIt involves organizing columns and tables to ensure their dependencies are properly enforced:\n\n*   **1NF (First Normal Form)**: Eliminate duplicate columns, create separate tables for related data, and identify each row with a unique primary key.\n*   **2NF (Second Normal Form)**: Must be in 1NF, and all non-key columns must depend entirely on the primary key (no partial dependencies).\n*   **3NF (Third Normal Form)**: Must be in 2NF, and no non-key columns depend transitively on the primary key (no transitive dependencies).\n\nNormalization makes the database efficient, avoids insert/update/delete anomalies, and optimizes storage.',
    created_at: new Date(Date.now() - 3600000 * 1).toISOString(),
  }
];

const DEFAULT_PLANS: StudyPlan[] = [
  {
    plan_id: 'plan1',
    user_id: 'u1',
    task: 'DBMS Revision - Normal Forms & SQL Joins',
    priority: 'High',
    deadline: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    status: 'Pending',
  },
  {
    plan_id: 'plan2',
    user_id: 'u1',
    task: 'AI Assignment - Search Algorithms',
    priority: 'Medium',
    deadline: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    status: 'Pending',
  },
  {
    plan_id: 'plan3',
    user_id: 'u1',
    task: 'Java Coding Practice - Dynamic Programming',
    priority: 'High',
    deadline: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    status: 'Completed',
  }
];

const DEFAULT_PROGRESS: ProgressItem[] = [
  {
    progress_id: 'prog1',
    user_id: 'u1',
    subject: 'DBMS',
    completion_percentage: 45,
    updated_at: new Date().toISOString(),
  },
  {
    progress_id: 'prog2',
    user_id: 'u1',
    subject: 'Java OOP',
    completion_percentage: 80,
    updated_at: new Date().toISOString(),
  },
  {
    progress_id: 'prog3',
    user_id: 'u1',
    subject: 'Web Technologies',
    completion_percentage: 65,
    updated_at: new Date().toISOString(),
  },
  {
    progress_id: 'prog4',
    user_id: 'u1',
    subject: 'Software Engineering',
    completion_percentage: 50,
    updated_at: new Date().toISOString(),
  }
];

// Helper to fetch all local JSON data for dynamic migration
export function getAllJSONData() {
  return {
    students: readData<Student>(PATHS.students, []),
    users: readData<User>(PATHS.users, DEFAULT_USERS),
    profiles: readData<StudentProfile>(PATHS.profiles, DEFAULT_PROFILES),
    chats: readData<ChatMessage>(PATHS.chats, DEFAULT_CHATS),
    plans: readData<StudyPlan>(PATHS.plans, DEFAULT_PLANS),
    progress: readData<ProgressItem>(PATHS.progress, DEFAULT_PROGRESS),
    examReadiness: readData<ExamReadiness>(PATHS.examReadiness, []),
    weeklyReports: readData<WeeklyReport>(PATHS.weeklyReports, []),
    moodTracker: readData<MoodTracker>(PATHS.moodTracker, []),
    careerRoadmaps: readData<CareerRoadmap>(PATHS.careerRoadmaps, []),
    dailyChallenges: readData<DailyChallenge>(PATHS.dailyChallenges, []),
    notifications: readData<Notification>(PATHS.notifications, []),
    learningResources: readData<LearningResource>(PATHS.learningResources, []),
  };
}

// Unified Database API
export const db = {
  // --- STUDENTS ---
  async getStudents(): Promise<Student[]> {
    if (useMySQL()) {
      try {
        return await query<Student>('SELECT * FROM students ORDER BY id DESC');
      } catch (err) {
        console.error('MySQL getStudents fallback to JSON:', err);
      }
    }
    return readData<Student>(PATHS.students, []);
  },

  async getStudentById(id: number): Promise<Student | undefined> {
    if (useMySQL()) {
      try {
        const rows = await query<Student>('SELECT * FROM students WHERE id = ? LIMIT 1', [id]);
        return rows[0];
      } catch (err) {
        console.error('MySQL getStudentById fallback to JSON:', err);
      }
    }
    const students = await this.getStudents();
    return students.find((s) => s.id === id);
  },

  async createStudent(student: Omit<Student, 'id' | 'created_at'>): Promise<Student> {
    const createdAt = new Date().toISOString();
    
    if (useMySQL()) {
      try {
        const res: any = await query(
          'INSERT INTO students (name, email, department, year, career_goal) VALUES (?, ?, ?, ?, ?)',
          [student.name, student.email, student.department, student.year, student.career_goal]
        );
        const insertId = res.insertId;
        const newStudent: Student = {
          ...student,
          id: insertId,
          created_at: createdAt
        };
        // Also auto-create a default StudentProfile and pre-populate some details
        await this.saveProfile({
          profile_id: '',
          user_id: String(insertId),
          department: student.department || 'Computer Science',
          semester: (student.year * 2) - 1 || 1,
          attendance: 75,
          cgpa: 8.0,
          weak_subject: 'DBMS',
          strong_subject: 'Java',
          learning_goal: student.career_goal || 'Software Engineer',
          preferred_study_time: 'Evening'
        });
        return newStudent;
      } catch (err) {
        console.error('MySQL createStudent fallback to JSON:', err);
      }
    }

    const students = readData<Student>(PATHS.students, []);
    const insertId = students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1;
    const newStudent: Student = {
      ...student,
      id: insertId,
      created_at: createdAt
    };
    students.push(newStudent);
    writeData(PATHS.students, students);

    // Also auto-create profile
    await this.saveProfile({
      profile_id: '',
      user_id: String(insertId),
      department: student.department || 'Computer Science',
      semester: (student.year * 2) - 1 || 1,
      attendance: 75,
      cgpa: 8.0,
      weak_subject: 'DBMS',
      strong_subject: 'Java',
      learning_goal: student.career_goal || 'Software Engineer',
      preferred_study_time: 'Evening'
    });

    return newStudent;
  },

  async updateStudent(id: number, student: Partial<Omit<Student, 'id' | 'created_at'>>): Promise<Student | undefined> {
    if (useMySQL()) {
      try {
        const fields: string[] = [];
        const values: any[] = [];
        if (student.name !== undefined) { fields.push('name = ?'); values.push(student.name); }
        if (student.email !== undefined) { fields.push('email = ?'); values.push(student.email); }
        if (student.department !== undefined) { fields.push('department = ?'); values.push(student.department); }
        if (student.year !== undefined) { fields.push('year = ?'); values.push(student.year); }
        if (student.career_goal !== undefined) { fields.push('career_goal = ?'); values.push(student.career_goal); }
        
        if (fields.length > 0) {
          values.push(id);
          await query(`UPDATE students SET ${fields.join(', ')} WHERE id = ?`, values);
        }
        
        const rows = await query<Student>('SELECT * FROM students WHERE id = ? LIMIT 1', [id]);
        if (rows[0]) {
          // Sync profile department if updated
          if (student.department || student.career_goal) {
            const profile = await this.getProfileByUserId(String(id));
            if (profile) {
              await this.saveProfile({
                ...profile,
                department: student.department || profile.department,
                learning_goal: student.career_goal || profile.learning_goal
              });
            }
          }
        }
        return rows[0];
      } catch (err) {
        console.error('MySQL updateStudent fallback to JSON:', err);
      }
    }

    const students = readData<Student>(PATHS.students, []);
    const index = students.findIndex(s => s.id === id);
    if (index > -1) {
      students[index] = { ...students[index], ...student };
      writeData(PATHS.students, students);
      
      if (student.department || student.career_goal) {
        const profile = await this.getProfileByUserId(String(id));
        if (profile) {
          await this.saveProfile({
            ...profile,
            department: student.department || profile.department,
            learning_goal: student.career_goal || profile.learning_goal
          });
        }
      }
      return students[index];
    }
    return undefined;
  },

  async deleteStudent(id: number): Promise<boolean> {
    if (useMySQL()) {
      try {
        const result: any = await query('DELETE FROM students WHERE id = ?', [id]);
        // Also delete related user, profile, etc if needed
        await query('DELETE FROM student_profiles WHERE user_id = ?', [String(id)]);
        await query('DELETE FROM chats WHERE user_id = ?', [String(id)]);
        await query('DELETE FROM study_plans WHERE user_id = ?', [String(id)]);
        await query('DELETE FROM progress WHERE user_id = ?', [String(id)]);
        await query('DELETE FROM exam_readiness WHERE student_id = ?', [String(id)]);
        await query('DELETE FROM weekly_reports WHERE student_id = ?', [String(id)]);
        await query('DELETE FROM mood_tracker WHERE student_id = ?', [String(id)]);
        await query('DELETE FROM career_roadmaps WHERE student_id = ?', [String(id)]);
        await query('DELETE FROM daily_challenges WHERE student_id = ?', [String(id)]);
        await query('DELETE FROM notifications WHERE student_id = ?', [String(id)]);
        await query('DELETE FROM learning_resources WHERE student_id = ?', [String(id)]);
        return result?.affectedRows > 0;
      } catch (err) {
        console.error('MySQL deleteStudent fallback to JSON:', err);
      }
    }

    const students = readData<Student>(PATHS.students, []);
    const initialLength = students.length;
    const filtered = students.filter(s => s.id !== id);
    writeData(PATHS.students, filtered);

    if (filtered.length < initialLength) {
      // Also delete from other JSON files
      const uStr = String(id);
      
      const profiles = readData<StudentProfile>(PATHS.profiles, []);
      writeData(PATHS.profiles, profiles.filter(p => p.user_id !== uStr));

      const chats = readData<ChatMessage>(PATHS.chats, []);
      writeData(PATHS.chats, chats.filter(c => c.user_id !== uStr));

      const plans = readData<StudyPlan>(PATHS.plans, []);
      writeData(PATHS.plans, plans.filter(p => p.user_id !== uStr));

      const progress = readData<ProgressItem>(PATHS.progress, []);
      writeData(PATHS.progress, progress.filter(p => p.user_id !== uStr));

      const readiness = readData<ExamReadiness>(PATHS.examReadiness, []);
      writeData(PATHS.examReadiness, readiness.filter(r => r.student_id !== uStr));

      const weeklyReports = readData<WeeklyReport>(PATHS.weeklyReports, []);
      writeData(PATHS.weeklyReports, weeklyReports.filter(w => w.student_id !== uStr));

      const moodTracker = readData<MoodTracker>(PATHS.moodTracker, []);
      writeData(PATHS.moodTracker, moodTracker.filter(m => m.student_id !== uStr));

      const careerRoadmaps = readData<CareerRoadmap>(PATHS.careerRoadmaps, []);
      writeData(PATHS.careerRoadmaps, careerRoadmaps.filter(c => c.student_id !== uStr));

      const dailyChallenges = readData<DailyChallenge>(PATHS.dailyChallenges, []);
      writeData(PATHS.dailyChallenges, dailyChallenges.filter(d => d.student_id !== uStr));

      const notifications = readData<Notification>(PATHS.notifications, []);
      writeData(PATHS.notifications, notifications.filter(n => n.student_id !== uStr));

      const learningResources = readData<LearningResource>(PATHS.learningResources, []);
      writeData(PATHS.learningResources, learningResources.filter(l => l.student_id !== uStr));

      return true;
    }
    return false;
  },

  // --- USERS ---
  async getUsers(): Promise<User[]> {
    if (useMySQL()) {
      try {
        return await query<User>('SELECT * FROM users');
      } catch (err) {
        console.error('MySQL getUsers fallback to JSON:', err);
      }
    }
    return readData<User>(PATHS.users, DEFAULT_USERS);
  },

  async getUserByEmail(email: string): Promise<User | undefined> {
    if (useMySQL()) {
      try {
        const rows = await query<User>('SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1', [email]);
        return rows[0];
      } catch (err) {
        console.error('MySQL getUserByEmail fallback to JSON:', err);
      }
    }
    const users = await this.getUsers();
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },

  async getUserById(userId: string): Promise<User | undefined> {
    if (useMySQL()) {
      try {
        const rows = await query<User>('SELECT * FROM users WHERE user_id = ? LIMIT 1', [userId]);
        return rows[0];
      } catch (err) {
        console.error('MySQL getUserById fallback to JSON:', err);
      }
    }
    const users = await this.getUsers();
    return users.find((u) => u.user_id === userId);
  },

  async createUser(user: Omit<User, 'user_id' | 'created_at'>): Promise<User> {
    const userId = 'u' + Math.random().toString(36).substring(2, 9);
    const createdAt = new Date().toISOString();
    const newUser: User = {
      ...user,
      user_id: userId,
      created_at: createdAt,
    };

    if (useMySQL()) {
      try {
        await query(
          'INSERT INTO users (user_id, name, email, password, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
          [newUser.user_id, newUser.name, newUser.email, newUser.password || 'password123', newUser.role, newUser.created_at]
        );
        // Create blank profile
        await this.saveProfile({
          profile_id: '',
          user_id: newUser.user_id,
          department: 'Computer Science',
          semester: 1,
          attendance: 100,
          cgpa: 8.0,
          weak_subject: 'None',
          strong_subject: 'None',
          learning_goal: 'General Studies',
          preferred_study_time: 'Evening',
        });
        return newUser;
      } catch (err) {
        console.error('MySQL createUser fallback to JSON:', err);
      }
    }

    const users = readData<User>(PATHS.users, DEFAULT_USERS);
    users.push(newUser);
    writeData(PATHS.users, users);

    await this.saveProfile({
      profile_id: '',
      user_id: newUser.user_id,
      department: 'Computer Science',
      semester: 1,
      attendance: 100,
      cgpa: 8.0,
      weak_subject: 'None',
      strong_subject: 'None',
      learning_goal: 'General Studies',
      preferred_study_time: 'Evening',
    });

    return newUser;
  },

  // --- STUDENT PROFILES ---
  async getProfiles(): Promise<StudentProfile[]> {
    if (useMySQL()) {
      try {
        return await query<StudentProfile>('SELECT * FROM student_profiles');
      } catch (err) {
        console.error('MySQL getProfiles fallback to JSON:', err);
      }
    }
    return readData<StudentProfile>(PATHS.profiles, DEFAULT_PROFILES);
  },

  async getProfileByUserId(userId: string): Promise<StudentProfile> {
    if (useMySQL()) {
      try {
        const rows = await query<StudentProfile>('SELECT * FROM student_profiles WHERE user_id = ? LIMIT 1', [userId]);
        if (rows[0]) {
          return rows[0];
        }
        // Auto-create default profile in MySQL
        const newProfile: StudentProfile = {
          profile_id: 'prof_' + Math.random().toString(36).substring(2, 9),
          user_id: userId,
          department: 'Computer Science',
          semester: 1,
          attendance: 100,
          cgpa: 8.0,
          weak_subject: 'None',
          strong_subject: 'None',
          learning_goal: 'General Studies',
          preferred_study_time: 'Evening',
        };
        await query(
          'INSERT INTO student_profiles (profile_id, user_id, department, semester, attendance, cgpa, weak_subject, strong_subject, learning_goal, preferred_study_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [newProfile.profile_id, newProfile.user_id, newProfile.department, newProfile.semester, newProfile.attendance, newProfile.cgpa, newProfile.weak_subject, newProfile.strong_subject, newProfile.learning_goal, newProfile.preferred_study_time]
        );
        return newProfile;
      } catch (err) {
        console.error('MySQL getProfileByUserId fallback to JSON:', err);
      }
    }

    const profiles = readData<StudentProfile>(PATHS.profiles, DEFAULT_PROFILES);
    let profile = profiles.find((p) => p.user_id === userId);
    if (!profile) {
      profile = {
        profile_id: 'prof_' + Math.random().toString(36).substring(2, 9),
        user_id: userId,
        department: 'Computer Science',
        semester: 1,
        attendance: 100,
        cgpa: 8.0,
        weak_subject: 'None',
        strong_subject: 'None',
        learning_goal: 'General Studies',
        preferred_study_time: 'Evening',
      };
      profiles.push(profile);
      writeData(PATHS.profiles, profiles);
    }
    return profile;
  },

  async saveProfile(profileData: Omit<StudentProfile, 'profile_id'> & { profile_id?: string }): Promise<StudentProfile> {
    const targetProfileId = profileData.profile_id || 'prof_' + Math.random().toString(36).substring(2, 9);
    const profile: StudentProfile = {
      ...profileData,
      profile_id: targetProfileId,
    };

    if (useMySQL()) {
      try {
        const exists = await query('SELECT profile_id FROM student_profiles WHERE user_id = ?', [profileData.user_id]);
        if (exists.length) {
          await query(
            'UPDATE student_profiles SET department = ?, semester = ?, attendance = ?, cgpa = ?, weak_subject = ?, strong_subject = ?, learning_goal = ?, preferred_study_time = ? WHERE user_id = ?',
            [profile.department, profile.semester, profile.attendance, profile.cgpa, profile.weak_subject, profile.strong_subject, profile.learning_goal, profile.preferred_study_time, profile.user_id]
          );
          profile.profile_id = exists[0].profile_id;
        } else {
          await query(
            'INSERT INTO student_profiles (profile_id, user_id, department, semester, attendance, cgpa, weak_subject, strong_subject, learning_goal, preferred_study_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [profile.profile_id, profile.user_id, profile.department, profile.semester, profile.attendance, profile.cgpa, profile.weak_subject, profile.strong_subject, profile.learning_goal, profile.preferred_study_time]
          );
        }
        return profile;
      } catch (err) {
        console.error('MySQL saveProfile fallback to JSON:', err);
      }
    }

    const profiles = readData<StudentProfile>(PATHS.profiles, DEFAULT_PROFILES);
    const existingIndex = profiles.findIndex((p) => p.user_id === profileData.user_id);
    if (existingIndex > -1) {
      profile.profile_id = profiles[existingIndex].profile_id;
      profiles[existingIndex] = profile;
    } else {
      profiles.push(profile);
    }
    writeData(PATHS.profiles, profiles);
    return profile;
  },

  // --- CHAT HISTORY ---
  async getChats(): Promise<ChatMessage[]> {
    if (useMySQL()) {
      try {
        return await query<ChatMessage>('SELECT * FROM chats');
      } catch (err) {
        console.error('MySQL getChats fallback to JSON:', err);
      }
    }
    return readData<ChatMessage>(PATHS.chats, DEFAULT_CHATS);
  },

  async getChatHistory(userId: string): Promise<ChatMessage[]> {
    if (useMySQL()) {
      try {
        return await query<ChatMessage>('SELECT * FROM chats WHERE user_id = ? ORDER BY created_at ASC', [userId]);
      } catch (err) {
        console.error('MySQL getChatHistory fallback to JSON:', err);
      }
    }
    const chats = await this.getChats();
    return chats
      .filter((c) => c.user_id === userId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  },

  async addChat(userId: string, question: string, response: string): Promise<ChatMessage> {
    const newChat: ChatMessage = {
      chat_id: 'chat_' + Math.random().toString(36).substring(2, 9),
      user_id: userId,
      question,
      response,
      created_at: new Date().toISOString(),
    };

    if (useMySQL()) {
      try {
        await query(
          'INSERT INTO chats (chat_id, user_id, question, response, created_at) VALUES (?, ?, ?, ?, ?)',
          [newChat.chat_id, newChat.user_id, newChat.question, newChat.response, newChat.created_at]
        );
        return newChat;
      } catch (err) {
        console.error('MySQL addChat fallback to JSON:', err);
      }
    }

    const chats = readData<ChatMessage>(PATHS.chats, DEFAULT_CHATS);
    chats.push(newChat);
    writeData(PATHS.chats, chats);
    return newChat;
  },

  async clearChatHistory(userId: string): Promise<void> {
    if (useMySQL()) {
      try {
        await query('DELETE FROM chats WHERE user_id = ?', [userId]);
        return;
      } catch (err) {
        console.error('MySQL clearChatHistory fallback to JSON:', err);
      }
    }
    const chats = readData<ChatMessage>(PATHS.chats, DEFAULT_CHATS);
    const filtered = chats.filter((c) => c.user_id !== userId);
    writeData(PATHS.chats, filtered);
  },

  // --- STUDY PLANS ---
  async getPlans(): Promise<StudyPlan[]> {
    if (useMySQL()) {
      try {
        return await query<StudyPlan>('SELECT * FROM study_plans');
      } catch (err) {
        console.error('MySQL getPlans fallback to JSON:', err);
      }
    }
    return readData<StudyPlan>(PATHS.plans, DEFAULT_PLANS);
  },

  async getStudyPlans(userId: string): Promise<StudyPlan[]> {
    if (useMySQL()) {
      try {
        return await query<StudyPlan>('SELECT * FROM study_plans WHERE user_id = ?', [userId]);
      } catch (err) {
        console.error('MySQL getStudyPlans fallback to JSON:', err);
      }
    }
    const plans = await this.getPlans();
    return plans.filter((p) => p.user_id === userId);
  },

  async createStudyPlan(planData: Omit<StudyPlan, 'plan_id' | 'status'> & { status?: 'Pending' | 'Completed' }): Promise<StudyPlan> {
    const newPlan: StudyPlan = {
      ...planData,
      plan_id: 'plan_' + Math.random().toString(36).substring(2, 9),
      status: planData.status || 'Pending',
    };

    if (useMySQL()) {
      try {
        await query(
          'INSERT INTO study_plans (plan_id, user_id, task, priority, deadline, status) VALUES (?, ?, ?, ?, ?, ?)',
          [newPlan.plan_id, newPlan.user_id, newPlan.task, newPlan.priority, newPlan.deadline, newPlan.status]
        );
        return newPlan;
      } catch (err) {
        console.error('MySQL createStudyPlan fallback to JSON:', err);
      }
    }

    const plans = readData<StudyPlan>(PATHS.plans, DEFAULT_PLANS);
    plans.push(newPlan);
    writeData(PATHS.plans, plans);
    return newPlan;
  },

  async updateStudyPlan(planId: string, status: 'Pending' | 'Completed'): Promise<StudyPlan | undefined> {
    if (useMySQL()) {
      try {
        await query('UPDATE study_plans SET status = ? WHERE plan_id = ?', [status, planId]);
        const rows = await query<StudyPlan>('SELECT * FROM study_plans WHERE plan_id = ? LIMIT 1', [planId]);
        return rows[0];
      } catch (err) {
        console.error('MySQL updateStudyPlan fallback to JSON:', err);
      }
    }

    const plans = readData<StudyPlan>(PATHS.plans, DEFAULT_PLANS);
    const plan = plans.find((p) => p.plan_id === planId);
    if (plan) {
      plan.status = status;
      writeData(PATHS.plans, plans);
    }
    return plan;
  },

  async deleteStudyPlan(planId: string): Promise<boolean> {
    if (useMySQL()) {
      try {
        const result: any = await query('DELETE FROM study_plans WHERE plan_id = ?', [planId]);
        return result?.affectedRows > 0;
      } catch (err) {
        console.error('MySQL deleteStudyPlan fallback to JSON:', err);
      }
    }

    const plans = readData<StudyPlan>(PATHS.plans, DEFAULT_PLANS);
    const initialLength = plans.length;
    const filtered = plans.filter((p) => p.plan_id !== planId);
    writeData(PATHS.plans, filtered);
    return filtered.length < initialLength;
  },

  // --- PROGRESS TRACKING ---
  async getProgressList(): Promise<ProgressItem[]> {
    if (useMySQL()) {
      try {
        return await query<ProgressItem>('SELECT * FROM progress');
      } catch (err) {
        console.error('MySQL getProgressList fallback to JSON:', err);
      }
    }
    return readData<ProgressItem>(PATHS.progress, DEFAULT_PROGRESS);
  },

  async getProgress(userId: string): Promise<ProgressItem[]> {
    if (useMySQL()) {
      try {
        return await query<ProgressItem>('SELECT * FROM progress WHERE user_id = ?', [userId]);
      } catch (err) {
        console.error('MySQL getProgress fallback to JSON:', err);
      }
    }
    const progressList = await this.getProgressList();
    return progressList.filter((p) => p.user_id === userId);
  },

  async saveProgress(userId: string, subject: string, completionPercentage: number): Promise<ProgressItem> {
    const progressId = 'prog_' + Math.random().toString(36).substring(2, 9);
    const item: ProgressItem = {
      progress_id: progressId,
      user_id: userId,
      subject,
      completion_percentage: Math.min(100, Math.max(0, completionPercentage)),
      updated_at: new Date().toISOString(),
    };

    if (useMySQL()) {
      try {
        const exists = await query<ProgressItem>('SELECT progress_id FROM progress WHERE user_id = ? AND LOWER(subject) = LOWER(?) LIMIT 1', [userId, subject]);
        if (exists.length) {
          item.progress_id = exists[0].progress_id;
          await query(
            'UPDATE progress SET completion_percentage = ?, updated_at = ? WHERE progress_id = ?',
            [item.completion_percentage, item.updated_at, item.progress_id]
          );
        } else {
          await query(
            'INSERT INTO progress (progress_id, user_id, subject, completion_percentage, updated_at) VALUES (?, ?, ?, ?, ?)',
            [item.progress_id, item.user_id, item.subject, item.completion_percentage, item.updated_at]
          );
        }
        return item;
      } catch (err) {
        console.error('MySQL saveProgress fallback to JSON:', err);
      }
    }

    const progressList = readData<ProgressItem>(PATHS.progress, DEFAULT_PROGRESS);
    const existingIndex = progressList.findIndex((p) => p.user_id === userId && p.subject.toLowerCase() === subject.toLowerCase());
    if (existingIndex > -1) {
      item.progress_id = progressList[existingIndex].progress_id;
      progressList[existingIndex] = item;
    } else {
      progressList.push(item);
    }
    writeData(PATHS.progress, progressList);
    return item;
  },

  async deleteProgress(progressId: string): Promise<boolean> {
    if (useMySQL()) {
      try {
        const result: any = await query('DELETE FROM progress WHERE progress_id = ?', [progressId]);
        return result?.affectedRows > 0;
      } catch (err) {
        console.error('MySQL deleteProgress fallback to JSON:', err);
      }
    }

    const progressList = readData<ProgressItem>(PATHS.progress, DEFAULT_PROGRESS);
    const initialLength = progressList.length;
    const filtered = progressList.filter((p) => p.progress_id !== progressId);
    writeData(PATHS.progress, filtered);
    return filtered.length < initialLength;
  },

  // --- MODULE 6: EXAM READINESS ANALYZER ---
  async getExamReadiness(studentId: string): Promise<ExamReadiness[]> {
    if (useMySQL()) {
      try {
        return await query<ExamReadiness>('SELECT * FROM exam_readiness');
      } catch (err) {
        console.error('MySQL getExamReadiness fallback to JSON:', err);
      }
    }
    return readData<ExamReadiness>(PATHS.examReadiness, []);
  },

  async getExamReadinessByStudent(studentId: string): Promise<ExamReadiness[]> {
    if (useMySQL()) {
      try {
        return await query<ExamReadiness>('SELECT * FROM exam_readiness WHERE student_id = ?', [studentId]);
      } catch (err) {
        console.error('MySQL getExamReadinessByStudent fallback to JSON:', err);
      }
    }
    const readiness = await this.getExamReadiness(studentId);
    return readiness.filter((r) => r.student_id === studentId);
  },

  async saveExamReadiness(studentId: string, subject: string, readinessScore: number, recommendation: string): Promise<ExamReadiness> {
    const id = 'er_' + Math.random().toString(36).substring(2, 9);
    const item: ExamReadiness = {
      id,
      student_id: studentId,
      subject,
      readiness_score: readinessScore,
      recommendation,
      generated_at: new Date().toISOString(),
    };

    if (useMySQL()) {
      try {
        const exists = await query<ExamReadiness>('SELECT id FROM exam_readiness WHERE student_id = ? AND LOWER(subject) = LOWER(?) LIMIT 1', [studentId, subject]);
        if (exists.length) {
          item.id = exists[0].id;
          await query(
            'UPDATE exam_readiness SET readiness_score = ?, recommendation = ?, generated_at = ? WHERE id = ?',
            [item.readiness_score, item.recommendation, item.generated_at, item.id]
          );
        } else {
          await query(
            'INSERT INTO exam_readiness (id, student_id, subject, readiness_score, recommendation, generated_at) VALUES (?, ?, ?, ?, ?, ?)',
            [item.id, item.student_id, item.subject, item.readiness_score, item.recommendation, item.generated_at]
          );
        }
        return item;
      } catch (err) {
        console.error('MySQL saveExamReadiness fallback to JSON:', err);
      }
    }

    const list = readData<ExamReadiness>(PATHS.examReadiness, []);
    const existingIndex = list.findIndex((r) => r.student_id === studentId && r.subject.toLowerCase() === subject.toLowerCase());
    if (existingIndex > -1) {
      item.id = list[existingIndex].id;
      list[existingIndex] = item;
    } else {
      list.push(item);
    }
    writeData(PATHS.examReadiness, list);
    return item;
  },

  // --- MODULE 7: WEEKLY REPORTS ---
  async getWeeklyReports(studentId: string): Promise<WeeklyReport[]> {
    if (useMySQL()) {
      try {
        return await query<WeeklyReport>('SELECT * FROM weekly_reports');
      } catch (err) {
        console.error('MySQL getWeeklyReports fallback to JSON:', err);
      }
    }
    return readData<WeeklyReport>(PATHS.weeklyReports, []);
  },

  async getWeeklyReportsByStudent(studentId: string): Promise<WeeklyReport[]> {
    if (useMySQL()) {
      try {
        return await query<WeeklyReport>('SELECT * FROM weekly_reports WHERE student_id = ?', [studentId]);
      } catch (err) {
        console.error('MySQL getWeeklyReportsByStudent fallback to JSON:', err);
      }
    }
    const reports = await this.getWeeklyReports(studentId);
    return reports.filter((r) => r.student_id === studentId);
  },

  async saveWeeklyReport(studentId: string, reportSummary: string): Promise<WeeklyReport> {
    const item: WeeklyReport = {
      id: 'wr_' + Math.random().toString(36).substring(2, 9),
      student_id: studentId,
      report_summary: reportSummary,
      generated_at: new Date().toISOString(),
    };

    if (useMySQL()) {
      try {
        await query(
          'INSERT INTO weekly_reports (id, student_id, report_summary, generated_at) VALUES (?, ?, ?, ?)',
          [item.id, item.student_id, item.report_summary, item.generated_at]
        );
        return item;
      } catch (err) {
        console.error('MySQL saveWeeklyReport fallback to JSON:', err);
      }
    }

    const list = readData<WeeklyReport>(PATHS.weeklyReports, []);
    list.push(item);
    writeData(PATHS.weeklyReports, list);
    return item;
  },

  // --- MODULE 8: MOOD TRACKER ---
  async getMoodTrackerLogs(studentId: string): Promise<MoodTracker[]> {
    if (useMySQL()) {
      try {
        return await query<MoodTracker>('SELECT * FROM mood_tracker');
      } catch (err) {
        console.error('MySQL getMoodTrackerLogs fallback to JSON:', err);
      }
    }
    return readData<MoodTracker>(PATHS.moodTracker, []);
  },

  async getMoodTrackerByStudent(studentId: string): Promise<MoodTracker[]> {
    if (useMySQL()) {
      try {
        return await query<MoodTracker>('SELECT * FROM mood_tracker WHERE student_id = ?', [studentId]);
      } catch (err) {
        console.error('MySQL getMoodTrackerByStudent fallback to JSON:', err);
      }
    }
    const logs = await this.getMoodTrackerLogs(studentId);
    return logs.filter((m) => m.student_id === studentId);
  },

  async saveMoodTracker(studentId: string, mood: 'Happy' | 'Normal' | 'Stressed' | 'Tired', recommendation: string): Promise<MoodTracker> {
    const item: MoodTracker = {
      id: 'mood_' + Math.random().toString(36).substring(2, 9),
      student_id: studentId,
      mood,
      recommendation,
      created_at: new Date().toISOString(),
    };

    if (useMySQL()) {
      try {
        await query(
          'INSERT INTO mood_tracker (id, student_id, mood, recommendation, created_at) VALUES (?, ?, ?, ?, ?)',
          [item.id, item.student_id, item.mood, item.recommendation, item.created_at]
        );
        return item;
      } catch (err) {
        console.error('MySQL saveMoodTracker fallback to JSON:', err);
      }
    }

    const list = readData<MoodTracker>(PATHS.moodTracker, []);
    list.push(item);
    writeData(PATHS.moodTracker, list);
    return item;
  },

  // --- MODULE 9: CAREER ROADMAPS ---
  async getCareerRoadmaps(studentId: string): Promise<CareerRoadmap[]> {
    if (useMySQL()) {
      try {
        return await query<CareerRoadmap>('SELECT * FROM career_roadmaps');
      } catch (err) {
        console.error('MySQL getCareerRoadmaps fallback to JSON:', err);
      }
    }
    return readData<CareerRoadmap>(PATHS.careerRoadmaps, []);
  },

  async getCareerRoadmapsByStudent(studentId: string): Promise<CareerRoadmap[]> {
    if (useMySQL()) {
      try {
        return await query<CareerRoadmap>('SELECT * FROM career_roadmaps WHERE student_id = ?', [studentId]);
      } catch (err) {
        console.error('MySQL getCareerRoadmapsByStudent fallback to JSON:', err);
      }
    }
    const roadmaps = await this.getCareerRoadmaps(studentId);
    return roadmaps.filter((c) => c.student_id === studentId);
  },

  async saveCareerRoadmap(studentId: string, careerGoal: string, roadmap: string): Promise<CareerRoadmap> {
    const id = 'road_' + Math.random().toString(36).substring(2, 9);
    const item: CareerRoadmap = {
      id,
      student_id: studentId,
      career_goal: careerGoal,
      roadmap,
      created_at: new Date().toISOString(),
    };

    if (useMySQL()) {
      try {
        const exists = await query<CareerRoadmap>('SELECT id FROM career_roadmaps WHERE student_id = ? AND career_goal = ? LIMIT 1', [studentId, careerGoal]);
        if (exists.length) {
          item.id = exists[0].id;
          await query(
            'UPDATE career_roadmaps SET roadmap = ?, created_at = ? WHERE id = ?',
            [item.roadmap, item.created_at, item.id]
          );
        } else {
          await query(
            'INSERT INTO career_roadmaps (id, student_id, career_goal, roadmap, created_at) VALUES (?, ?, ?, ?, ?)',
            [item.id, item.student_id, item.career_goal, item.roadmap, item.created_at]
          );
        }
        return item;
      } catch (err) {
        console.error('MySQL saveCareerRoadmap fallback to JSON:', err);
      }
    }

    const list = readData<CareerRoadmap>(PATHS.careerRoadmaps, []);
    const existingIndex = list.findIndex((c) => c.student_id === studentId && c.career_goal === careerGoal);
    if (existingIndex > -1) {
      item.id = list[existingIndex].id;
      list[existingIndex] = item;
    } else {
      list.push(item);
    }
    writeData(PATHS.careerRoadmaps, list);
    return item;
  },

  // --- MODULE 10: DAILY CHALLENGES ---
  async getDailyChallenges(studentId: string): Promise<DailyChallenge[]> {
    if (useMySQL()) {
      try {
        return await query<DailyChallenge>('SELECT * FROM daily_challenges');
      } catch (err) {
        console.error('MySQL getDailyChallenges fallback to JSON:', err);
      }
    }
    return readData<DailyChallenge>(PATHS.dailyChallenges, []);
  },

  async getDailyChallengesByStudent(studentId: string): Promise<DailyChallenge[]> {
    if (useMySQL()) {
      try {
        return await query<DailyChallenge>('SELECT * FROM daily_challenges WHERE student_id = ?', [studentId]);
      } catch (err) {
        console.error('MySQL getDailyChallengesByStudent fallback to JSON:', err);
      }
    }
    const challenges = await this.getDailyChallenges(studentId);
    return challenges.filter((c) => c.student_id === studentId);
  },

  async saveDailyChallenge(studentId: string, subject: string, challengeData: string, score: number): Promise<DailyChallenge> {
    const item: DailyChallenge = {
      id: 'dc_' + Math.random().toString(36).substring(2, 9),
      student_id: studentId,
      subject,
      challenge_data: challengeData,
      score,
      generated_at: new Date().toISOString(),
    };

    if (useMySQL()) {
      try {
        await query(
          'INSERT INTO daily_challenges (id, student_id, subject, challenge_data, score, generated_at) VALUES (?, ?, ?, ?, ?, ?)',
          [item.id, item.student_id, item.subject, item.challenge_data, item.score, item.generated_at]
        );
        return item;
      } catch (err) {
        console.error('MySQL saveDailyChallenge fallback to JSON:', err);
      }
    }

    const list = readData<DailyChallenge>(PATHS.dailyChallenges, []);
    list.push(item);
    writeData(PATHS.dailyChallenges, list);
    return item;
  },

  async updateDailyChallengeScore(challengeId: string, score: number): Promise<DailyChallenge | undefined> {
    if (useMySQL()) {
      try {
        await query('UPDATE daily_challenges SET score = ? WHERE id = ?', [score, challengeId]);
        const rows = await query<DailyChallenge>('SELECT * FROM daily_challenges WHERE id = ? LIMIT 1', [challengeId]);
        return rows[0];
      } catch (err) {
        console.error('MySQL updateDailyChallengeScore fallback to JSON:', err);
      }
    }

    const list = readData<DailyChallenge>(PATHS.dailyChallenges, []);
    const item = list.find((c) => c.id === challengeId);
    if (item) {
      item.score = score;
      writeData(PATHS.dailyChallenges, list);
    }
    return item;
  },

  // --- MODULE 11: SMART NOTIFICATIONS ---
  async getNotifications(studentId: string): Promise<Notification[]> {
    if (useMySQL()) {
      try {
        return await query<Notification>('SELECT * FROM notifications WHERE student_id = ? ORDER BY created_at DESC', [studentId]);
      } catch (err) {
        console.error('MySQL getNotifications fallback to JSON:', err);
      }
    }

    const defaultNotifs: Notification[] = [
      {
        id: 'notif_1',
        student_id: 'u1',
        notification: '⚠️ low attendance alert (72%) detected in DBMS. Attend classes to avoid debarment!',
        status: 'Unread',
        created_at: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 'notif_2',
        student_id: 'u1',
        notification: '📚 Study challenge: Practice SQL joins today in Daily Challenges to improve weak area DBMS.',
        status: 'Unread',
        created_at: new Date(Date.now() - 10800000).toISOString(),
      },
      {
        id: 'notif_3',
        student_id: 'u1',
        notification: '📊 Weekly Report core compiled: Digital Twin advice summary is ready for download.',
        status: 'Read',
        created_at: new Date(Date.now() - 86400000).toISOString(),
      }
    ];

    const data = readData<Notification>(PATHS.notifications, defaultNotifs);
    return data.filter((n) => n.student_id === studentId);
  },

  async createNotification(studentId: string, text: string): Promise<Notification> {
    const item: Notification = {
      id: 'notif_' + Math.random().toString(36).substring(2, 9),
      student_id: studentId,
      notification: text,
      status: 'Unread',
      created_at: new Date().toISOString(),
    };

    if (useMySQL()) {
      try {
        await query(
          'INSERT INTO notifications (id, student_id, notification, status, created_at) VALUES (?, ?, ?, ?, ?)',
          [item.id, item.student_id, item.notification, item.status, item.created_at]
        );
        return item;
      } catch (err) {
        console.error('MySQL createNotification fallback to JSON:', err);
      }
    }

    const list = readData<Notification>(PATHS.notifications, []);
    list.push(item);
    writeData(PATHS.notifications, list);
    return item;
  },

  async markNotificationAsRead(notificationId: string): Promise<Notification | undefined> {
    if (useMySQL()) {
      try {
        await query('UPDATE notifications SET status = "Read" WHERE id = ?', [notificationId]);
        const rows = await query<Notification>('SELECT * FROM notifications WHERE id = ? LIMIT 1', [notificationId]);
        return rows[0];
      } catch (err) {
        console.error('MySQL markNotificationAsRead fallback to JSON:', err);
      }
    }

    const list = readData<Notification>(PATHS.notifications, []);
    const item = list.find((n) => n.id === notificationId);
    if (item) {
      item.status = 'Read';
      writeData(PATHS.notifications, list);
    }
    return item;
  },

  async clearAllNotifications(studentId: string): Promise<void> {
    if (useMySQL()) {
      try {
        await query('DELETE FROM notifications WHERE student_id = ?', [studentId]);
        return;
      } catch (err) {
        console.error('MySQL clearAllNotifications fallback to JSON:', err);
      }
    }

    const list = readData<Notification>(PATHS.notifications, []);
    const filtered = list.filter((n) => n.student_id !== studentId);
    writeData(PATHS.notifications, filtered);
  },

  // --- MODULE 12: LEARNING RESOURCES ---
  async getLearningResources(studentId: string): Promise<LearningResource[]> {
    if (useMySQL()) {
      try {
        return await query<LearningResource>('SELECT * FROM learning_resources WHERE student_id = ?', [studentId]);
      } catch (err) {
        console.error('MySQL getLearningResources fallback to JSON:', err);
      }
    }

    const defaultResources: LearningResource[] = [
      {
        id: 'res_1',
        student_id: 'u1',
        subject: 'DBMS',
        title: 'SQL Joins Complete Guide (Inner, Left, Right)',
        resource_type: 'YouTube tutorials',
        resource_link: 'https://www.youtube.com/results?search_query=sql+joins+tutorial',
      },
      {
        id: 'res_2',
        student_id: 'u1',
        subject: 'DBMS',
        title: 'Normal Forms Cheat Sheet (1NF, 2NF, 3NF)',
        resource_type: 'Cheat sheets',
        resource_link: 'https://en.wikipedia.org/wiki/Database_normalization',
      },
      {
        id: 'res_3',
        student_id: 'u1',
        subject: 'DBMS',
        title: 'GeeksforGeeks Database Normalization Practice Problems',
        resource_type: 'Practice questions',
        resource_link: 'https://www.geeksforgeeks.org/dbms-normalization-practice-questions/',
      },
      {
        id: 'res_4',
        student_id: 'u1',
        subject: 'Java',
        title: 'Core Java OOP Concepts Explained',
        resource_type: 'Documentation',
        resource_link: 'https://docs.oracle.com/javase/tutorial/java/concepts/',
      }
    ];

    const data = readData<LearningResource>(PATHS.learningResources, defaultResources);
    return data.filter((r) => r.student_id === studentId);
  },

  async addLearningResource(studentId: string, subject: string, title: string, resourceType: string, resourceLink: string): Promise<LearningResource> {
    const item: LearningResource = {
      id: 'res_' + Math.random().toString(36).substring(2, 9),
      student_id: studentId,
      subject,
      title,
      resource_type: resourceType,
      resource_link: resourceLink,
    };

    if (useMySQL()) {
      try {
        await query(
          'INSERT INTO learning_resources (id, student_id, subject, title, resource_type, resource_link) VALUES (?, ?, ?, ?, ?, ?)',
          [item.id, item.student_id, item.subject, item.title, item.resource_type, item.resource_link]
        );
        return item;
      } catch (err) {
        console.error('MySQL addLearningResource fallback to JSON:', err);
      }
    }

    const list = readData<LearningResource>(PATHS.learningResources, []);
    list.push(item);
    writeData(PATHS.learningResources, list);
    return item;
  },

  async deleteLearningResource(id: string): Promise<boolean> {
    if (useMySQL()) {
      try {
        const result: any = await query('DELETE FROM learning_resources WHERE id = ?', [id]);
        return result?.affectedRows > 0;
      } catch (err) {
        console.error('MySQL deleteLearningResource fallback to JSON:', err);
      }
    }

    const list = readData<LearningResource>(PATHS.learningResources, []);
    const initialLength = list.length;
    const filtered = list.filter((r) => r.id !== id);
    writeData(PATHS.learningResources, filtered);
    return filtered.length < initialLength;
  },
};
