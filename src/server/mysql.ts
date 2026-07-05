import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

// Local MySQL config persistence path
const CONFIG_PATH = path.resolve(process.cwd(), 'data', 'mysql_config.json');

export interface MySQLConfig {
  host?: string;
  port?: number;
  user?: string;
  password?: string;
  database?: string;
}

let pool: mysql.Pool | null = null;
let isConnected = false;
let connectionError: string | null = null;

// Load config from process.env or persistent config file
export function getMySQLConfig(): MySQLConfig {
  let config: MySQLConfig = {
    host: process.env.MYSQL_HOST || process.env.DB_HOST,
    port: Number(process.env.MYSQL_PORT || process.env.DB_PORT) || 3306,
    user: process.env.MYSQL_USER || process.env.DB_USER,
    password: process.env.MYSQL_PASSWORD || process.env.DB_PASSWORD,
    database: process.env.MYSQL_DATABASE || process.env.DB_DATABASE,
  };

  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const saved = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
      config = { ...config, ...saved };
    }
  } catch (err) {
    console.error('Failed to read MySQL persistent config:', err);
  }

  return config;
}

// Save config dynamically
export function saveMySQLConfig(config: MySQLConfig): void {
  try {
    const dir = path.dirname(CONFIG_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf8');
    // Force re-initialization of pool
    if (pool) {
      pool.end().catch(() => {});
      pool = null;
    }
    isConnected = false;
    connectionError = null;
  } catch (err) {
    console.error('Failed to save MySQL config:', err);
  }
}

// Initialize MySQL Pool and run migrations
export async function initMySQL(forceConfig?: MySQLConfig): Promise<{ success: boolean; error: string | null }> {
  const config = forceConfig || getMySQLConfig();

  if (!config.host || !config.user || !config.database) {
    connectionError = 'MySQL is not fully configured. Please provide host, user, and database.';
    isConnected = false;
    return { success: false, error: connectionError };
  }

  try {
    if (pool) {
      await pool.end().catch(() => {});
    }

    pool = mysql.createPool({
      host: config.host,
      port: Number(config.port) || 3306,
      user: config.user,
      password: config.password || '',
      database: config.database,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      connectTimeout: 5000,
    });

    // Test connection
    const conn = await pool.getConnection();
    conn.release();

    isConnected = true;
    connectionError = null;

    // Run Table Migrations
    await runMigrations();

    console.log('Successfully connected to MySQL database and verified schemas!');
    return { success: true, error: null };
  } catch (err: any) {
    console.error('MySQL Connection Error:', err.message);
    connectionError = err.message || 'Unknown database connection error';
    isConnected = false;
    pool = null;
    return { success: false, error: connectionError };
  }
}

// Check status
export function getMySQLStatus() {
  const config = getMySQLConfig();
  return {
    configured: !!(config.host && config.user && config.database),
    connected: isConnected,
    error: connectionError,
    config: {
      host: config.host || '',
      port: config.port || 3306,
      user: config.user || '',
      database: config.database || '',
      hasPassword: !!config.password,
    }
  };
}

// Execute queries safely
export async function query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  if (!pool || !isConnected) {
    throw new Error('MySQL connection pool is not active.');
  }
  try {
    const [rows] = await pool.execute(sql, params);
    return rows as T[];
  } catch (err: any) {
    console.error(`Database query failed: ${sql}`, err);
    throw err;
  }
}

// Run basic migrations to create tables if they do not exist
async function runMigrations(): Promise<void> {
  const tables = [
    // 0. Students
    `CREATE TABLE IF NOT EXISTS students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE,
      department VARCHAR(50),
      year INT,
      career_goal VARCHAR(100),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;`,

    // 1. Users
    `CREATE TABLE IF NOT EXISTS users (
      user_id VARCHAR(50) PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) NOT NULL UNIQUE,
      password VARCHAR(100),
      role VARCHAR(20) NOT NULL,
      created_at VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB;`,

    // 2. Student Profiles
    `CREATE TABLE IF NOT EXISTS student_profiles (
      profile_id VARCHAR(50) PRIMARY KEY,
      user_id VARCHAR(50) NOT NULL UNIQUE,
      department VARCHAR(100) NOT NULL,
      semester INT NOT NULL,
      attendance INT NOT NULL,
      cgpa DOUBLE NOT NULL,
      weak_subject VARCHAR(100) NOT NULL,
      strong_subject VARCHAR(100) NOT NULL,
      learning_goal TEXT,
      preferred_study_time VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB;`,

    // 3. Chats
    `CREATE TABLE IF NOT EXISTS chats (
      chat_id VARCHAR(50) PRIMARY KEY,
      user_id VARCHAR(50) NOT NULL,
      question TEXT NOT NULL,
      response TEXT NOT NULL,
      created_at VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB;`,

    // 4. Study Plans
    `CREATE TABLE IF NOT EXISTS study_plans (
      plan_id VARCHAR(50) PRIMARY KEY,
      user_id VARCHAR(50) NOT NULL,
      task TEXT NOT NULL,
      priority VARCHAR(20) NOT NULL,
      deadline VARCHAR(50) NOT NULL,
      status VARCHAR(20) NOT NULL
    ) ENGINE=InnoDB;`,

    // 5. Progress
    `CREATE TABLE IF NOT EXISTS progress (
      progress_id VARCHAR(50) PRIMARY KEY,
      user_id VARCHAR(50) NOT NULL,
      subject VARCHAR(100) NOT NULL,
      completion_percentage INT NOT NULL,
      updated_at VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB;`,

    // 6. Exam Readiness
    `CREATE TABLE IF NOT EXISTS exam_readiness (
      id VARCHAR(50) PRIMARY KEY,
      student_id VARCHAR(50) NOT NULL,
      subject VARCHAR(100) NOT NULL,
      readiness_score INT NOT NULL,
      recommendation TEXT,
      generated_at VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB;`,

    // 7. Weekly Reports
    `CREATE TABLE IF NOT EXISTS weekly_reports (
      id VARCHAR(50) PRIMARY KEY,
      student_id VARCHAR(50) NOT NULL,
      report_summary TEXT NOT NULL,
      generated_at VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB;`,

    // 8. Mood Tracker
    `CREATE TABLE IF NOT EXISTS mood_tracker (
      id VARCHAR(50) PRIMARY KEY,
      student_id VARCHAR(50) NOT NULL,
      mood VARCHAR(50) NOT NULL,
      recommendation TEXT,
      created_at VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB;`,

    // 9. Career Roadmaps
    `CREATE TABLE IF NOT EXISTS career_roadmaps (
      id VARCHAR(50) PRIMARY KEY,
      student_id VARCHAR(50) NOT NULL,
      career_goal TEXT NOT NULL,
      roadmap TEXT NOT NULL,
      created_at VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB;`,

    // 10. Daily Challenges
    `CREATE TABLE IF NOT EXISTS daily_challenges (
      id VARCHAR(50) PRIMARY KEY,
      student_id VARCHAR(50) NOT NULL,
      subject VARCHAR(100) NOT NULL,
      challenge_data TEXT NOT NULL,
      score INT NOT NULL,
      generated_at VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB;`,

    // 11. Notifications
    `CREATE TABLE IF NOT EXISTS notifications (
      id VARCHAR(50) PRIMARY KEY,
      student_id VARCHAR(50) NOT NULL,
      notification TEXT NOT NULL,
      status VARCHAR(20) NOT NULL,
      created_at VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB;`,

    // 12. Learning Resources
    `CREATE TABLE IF NOT EXISTS learning_resources (
      id VARCHAR(50) PRIMARY KEY,
      student_id VARCHAR(50) NOT NULL,
      subject VARCHAR(100) NOT NULL,
      title TEXT NOT NULL,
      resource_type VARCHAR(50) NOT NULL,
      resource_link TEXT NOT NULL
    ) ENGINE=InnoDB;`
  ];

  for (const tableSql of tables) {
    await query(tableSql);
  }
}

// Transfer/Migrate data from local JSON files to MySQL
export async function migrateJSONToMySQL(jsonData: {
  students?: any[];
  users: any[];
  profiles: any[];
  chats: any[];
  plans: any[];
  progress: any[];
  examReadiness: any[];
  weeklyReports: any[];
  moodTracker: any[];
  careerRoadmaps: any[];
  dailyChallenges: any[];
  notifications: any[];
  learningResources: any[];
}): Promise<{ success: boolean; migratedCounts: Record<string, number> }> {
  if (!isConnected) {
    throw new Error('MySQL is not connected. Cannot migrate.');
  }

  const migratedCounts: Record<string, number> = {};

  try {
    // 0. Students
    if (jsonData.students?.length) {
      let count = 0;
      for (const item of jsonData.students) {
        const exists = await query('SELECT id FROM students WHERE id = ? OR email = ?', [item.id, item.email]);
        if (!exists.length) {
          await query(
            'INSERT INTO students (id, name, email, department, year, career_goal, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [item.id, item.name, item.email, item.department, item.year, item.career_goal, item.created_at || new Date().toISOString()]
          );
          count++;
        }
      }
      migratedCounts.students = count;
    }

    // 1. Users
    if (jsonData.users?.length) {
      let count = 0;
      for (const item of jsonData.users) {
        const exists = await query('SELECT user_id FROM users WHERE user_id = ? OR email = ?', [item.user_id, item.email]);
        if (!exists.length) {
          await query(
            'INSERT INTO users (user_id, name, email, password, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
            [item.user_id, item.name, item.email, item.password || 'password123', item.role, item.created_at || new Date().toISOString()]
          );
          count++;
        }
      }
      migratedCounts.users = count;
    }

    // 2. Student Profiles
    if (jsonData.profiles?.length) {
      let count = 0;
      for (const item of jsonData.profiles) {
        const exists = await query('SELECT profile_id FROM student_profiles WHERE profile_id = ? OR user_id = ?', [item.profile_id, item.user_id]);
        if (!exists.length) {
          await query(
            'INSERT INTO student_profiles (profile_id, user_id, department, semester, attendance, cgpa, weak_subject, strong_subject, learning_goal, preferred_study_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [item.profile_id, item.user_id, item.department, item.semester, item.attendance, item.cgpa, item.weak_subject, item.strong_subject, item.learning_goal || '', item.preferred_study_time]
          );
          count++;
        }
      }
      migratedCounts.profiles = count;
    }

    // 3. Chats
    if (jsonData.chats?.length) {
      let count = 0;
      for (const item of jsonData.chats) {
        const exists = await query('SELECT chat_id FROM chats WHERE chat_id = ?', [item.chat_id]);
        if (!exists.length) {
          await query(
            'INSERT INTO chats (chat_id, user_id, question, response, created_at) VALUES (?, ?, ?, ?, ?)',
            [item.chat_id, item.user_id, item.question, item.response, item.created_at || new Date().toISOString()]
          );
          count++;
        }
      }
      migratedCounts.chats = count;
    }

    // 4. Study Plans
    if (jsonData.plans?.length) {
      let count = 0;
      for (const item of jsonData.plans) {
        const exists = await query('SELECT plan_id FROM study_plans WHERE plan_id = ?', [item.plan_id]);
        if (!exists.length) {
          await query(
            'INSERT INTO study_plans (plan_id, user_id, task, priority, deadline, status) VALUES (?, ?, ?, ?, ?, ?)',
            [item.plan_id, item.user_id, item.task, item.priority, item.deadline, item.status]
          );
          count++;
        }
      }
      migratedCounts.plans = count;
    }

    // 5. Progress
    if (jsonData.progress?.length) {
      let count = 0;
      for (const item of jsonData.progress) {
        const exists = await query('SELECT progress_id FROM progress WHERE progress_id = ?', [item.progress_id]);
        if (!exists.length) {
          await query(
            'INSERT INTO progress (progress_id, user_id, subject, completion_percentage, updated_at) VALUES (?, ?, ?, ?, ?)',
            [item.progress_id, item.user_id, item.subject, item.completion_percentage, item.updated_at || new Date().toISOString()]
          );
          count++;
        }
      }
      migratedCounts.progress = count;
    }

    // 6. Exam Readiness
    if (jsonData.examReadiness?.length) {
      let count = 0;
      for (const item of jsonData.examReadiness) {
        const exists = await query('SELECT id FROM exam_readiness WHERE id = ?', [item.id]);
        if (!exists.length) {
          await query(
            'INSERT INTO exam_readiness (id, student_id, subject, readiness_score, recommendation, generated_at) VALUES (?, ?, ?, ?, ?, ?)',
            [item.id, item.student_id, item.subject, item.readiness_score, item.recommendation, item.generated_at]
          );
          count++;
        }
      }
      migratedCounts.examReadiness = count;
    }

    // 7. Weekly Reports
    if (jsonData.weeklyReports?.length) {
      let count = 0;
      for (const item of jsonData.weeklyReports) {
        const exists = await query('SELECT id FROM weekly_reports WHERE id = ?', [item.id]);
        if (!exists.length) {
          await query(
            'INSERT INTO weekly_reports (id, student_id, report_summary, generated_at) VALUES (?, ?, ?, ?)',
            [item.id, item.student_id, item.report_summary, item.generated_at]
          );
          count++;
        }
      }
      migratedCounts.weeklyReports = count;
    }

    // 8. Mood Tracker
    if (jsonData.moodTracker?.length) {
      let count = 0;
      for (const item of jsonData.moodTracker) {
        const exists = await query('SELECT id FROM mood_tracker WHERE id = ?', [item.id]);
        if (!exists.length) {
          await query(
            'INSERT INTO mood_tracker (id, student_id, mood, recommendation, created_at) VALUES (?, ?, ?, ?, ?)',
            [item.id, item.student_id, item.mood, item.recommendation, item.created_at]
          );
          count++;
        }
      }
      migratedCounts.moodTracker = count;
    }

    // 9. Career Roadmaps
    if (jsonData.careerRoadmaps?.length) {
      let count = 0;
      for (const item of jsonData.careerRoadmaps) {
        const exists = await query('SELECT id FROM career_roadmaps WHERE id = ?', [item.id]);
        if (!exists.length) {
          await query(
            'INSERT INTO career_roadmaps (id, student_id, career_goal, roadmap, created_at) VALUES (?, ?, ?, ?, ?)',
            [item.id, item.student_id, item.career_goal, item.roadmap, item.created_at]
          );
          count++;
        }
      }
      migratedCounts.careerRoadmaps = count;
    }

    // 10. Daily Challenges
    if (jsonData.dailyChallenges?.length) {
      let count = 0;
      for (const item of jsonData.dailyChallenges) {
        const exists = await query('SELECT id FROM daily_challenges WHERE id = ?', [item.id]);
        if (!exists.length) {
          await query(
            'INSERT INTO daily_challenges (id, student_id, subject, challenge_data, score, generated_at) VALUES (?, ?, ?, ?, ?, ?)',
            [item.id, item.student_id, item.subject, item.challenge_data, item.score, item.generated_at]
          );
          count++;
        }
      }
      migratedCounts.dailyChallenges = count;
    }

    // 11. Notifications
    if (jsonData.notifications?.length) {
      let count = 0;
      for (const item of jsonData.notifications) {
        const exists = await query('SELECT id FROM notifications WHERE id = ?', [item.id]);
        if (!exists.length) {
          await query(
            'INSERT INTO notifications (id, student_id, notification, status, created_at) VALUES (?, ?, ?, ?, ?)',
            [item.id, item.student_id, item.notification, item.status, item.created_at]
          );
          count++;
        }
      }
      migratedCounts.notifications = count;
    }

    // 12. Learning Resources
    if (jsonData.learningResources?.length) {
      let count = 0;
      for (const item of jsonData.learningResources) {
        const exists = await query('SELECT id FROM learning_resources WHERE id = ?', [item.id]);
        if (!exists.length) {
          await query(
            'INSERT INTO learning_resources (id, student_id, subject, title, resource_type, resource_link) VALUES (?, ?, ?, ?, ?, ?)',
            [item.id, item.student_id, item.subject, item.title, item.resource_type, item.resource_link]
          );
          count++;
        }
      }
      migratedCounts.learningResources = count;
    }

    return { success: true, migratedCounts };
  } catch (err) {
    console.error('Migration error:', err);
    throw err;
  }
}
