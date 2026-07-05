import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { db, initMySQL, getMySQLStatus, saveMySQLConfig, migrateJSONToMySQL, getAllJSONData } from './src/server/db.js';

// Load environment variables
dotenv.config();

// Handle path resolution safely across ESM (dev) and CJS (prod)
const __dirname = typeof __filename !== 'undefined' 
  ? path.dirname(__filename) 
  : (typeof import.meta !== 'undefined' && import.meta.url ? path.dirname(fileURLToPath(import.meta.url)) : process.cwd());

// Lazy-initialized Gemini client helper
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Please add your Gemini API Key in the Settings > Secrets panel.');
  }

  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  app.use(express.json());
  // Initialize MySQL database dynamically if configured
  try {
    const initResult = await initMySQL();
    if (initResult.success) {
      console.log('MySQL Database initialized successfully on startup.');
    } else {
      console.log('Using local JSON files (MySQL config pending or offline):', initResult.error);
    }
  } catch (err) {
    console.error('Failed to run database startup checks:', err);
  }


  // --- REST API ENDPOINTS ---

  // Health check
  app.get('/api/health', async (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // --- STUDENT API ENDPOINTS (Multi-student Platform Support) ---
  
  const getStudentsHandler = async (req: express.Request, res: express.Response) => {
    try {
      const students = await db.getStudents();
      res.json(students);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  };
  app.get('/api/students', getStudentsHandler);
  app.get('/students', getStudentsHandler);

  const createStudentHandler = async (req: express.Request, res: express.Response) => {
    try {
      const { name, email, department, year, career_goal } = req.body;
      if (!name) {
        res.status(400).json({ error: 'Name is required' });
        return;
      }
      const newStudent = await db.createStudent({
        name,
        email: email || `${name.toLowerCase().replace(/\s+/g, '')}@edu.com`,
        department: department || 'Computer Science',
        year: Number(year) || 1,
        career_goal: career_goal || 'Software Engineer'
      });
      res.status(201).json(newStudent);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  };
  app.post('/api/students', createStudentHandler);
  app.post('/students', createStudentHandler);

  const getStudentByIdHandler = async (req: express.Request, res: express.Response) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid student ID format' });
        return;
      }
      const student = await db.getStudentById(id);
      if (!student) {
        res.status(404).json({ error: 'Student not found' });
        return;
      }
      res.json(student);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  };
  app.get('/api/students/:id', getStudentByIdHandler);
  app.get('/students/:id', getStudentByIdHandler);

  const updateStudentHandler = async (req: express.Request, res: express.Response) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid student ID format' });
        return;
      }
      const { name, email, department, year, career_goal } = req.body;
      const updated = await db.updateStudent(id, {
        name,
        email,
        department,
        year: year !== undefined ? Number(year) : undefined,
        career_goal
      });
      if (!updated) {
        res.status(404).json({ error: 'Student not found' });
        return;
      }
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  };
  app.put('/api/students/:id', updateStudentHandler);
  app.put('/students/:id', updateStudentHandler);

  const deleteStudentHandler = async (req: express.Request, res: express.Response) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid student ID' });
        return;
      }
      const success = await db.deleteStudent(id);
      if (!success) {
        res.status(404).json({ error: 'Student not found' });
        return;
      }
      res.json({ message: 'Student and all associated academic records deleted successfully' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  };
  app.delete('/api/students/:id', deleteStudentHandler);
  app.delete('/students/:id', deleteStudentHandler);

  // --- DATABASE CONFIG & STATUS ENDPOINTS ---

  // Get current MySQL status
  app.get('/api/db-status', async (req, res) => {
    res.json(getMySQLStatus());
  });

  // Save config & test connection
  app.post('/api/db-config', async (req, res) => {
    try {
      const config = req.body;
      saveMySQLConfig(config);
      const result = await initMySQL(config);
      res.json({ success: result.success, error: result.error, status: getMySQLStatus() });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Migrate JSON to MySQL
  app.post('/api/db-migrate', async (req, res) => {
    try {
      const status = getMySQLStatus();
      if (!status.connected) {
        res.status(400).json({ error: 'MySQL is not connected. Connect first.' });
        return;
      }
      const data = getAllJSONData();
      const result = await migrateJSONToMySQL(data);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Module 1: Student Login & Registration
  app.post('/api/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
         res.status(400).json({ error: 'Email and password are required' });
         return;
      }

      const user = await db.getUserByEmail(email);
      if (!user) {
         res.status(401).json({ error: 'User not found. Register to create an account.' });
         return;
      }

      // Plaintext check for demo purposes
      if (user.password !== password) {
         res.status(401).json({ error: 'Incorrect password' });
         return;
      }

      const profile = await db.getProfileByUserId(user.user_id);
      res.json({ user: { user_id: user.user_id, name: user.name, email: user.email, role: user.role }, profile });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/register', async (req, res) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
         res.status(400).json({ error: 'Name, email and password are required' });
         return;
      }

      const existing = await db.getUserByEmail(email);
      if (existing) {
         res.status(400).json({ error: 'An account with this email already exists' });
         return;
      }

      const user = await db.createUser({ name, email, password, role: 'student' });
      const profile = await db.getProfileByUserId(user.user_id);

      res.json({ user: { user_id: user.user_id, name: user.name, email: user.email, role: user.role }, profile });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Module 2: Student Academic Profile
  app.get('/api/profile/:userId', async (req, res) => {
    try {
      const profile = await db.getProfileByUserId(req.params.userId);
      res.json(profile);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/profile', async (req, res) => {
    try {
      const { user_id, department, semester, attendance, cgpa, weak_subject, strong_subject, learning_goal, preferred_study_time } = req.body;
      if (!user_id) {
         res.status(400).json({ error: 'User ID is required' });
         return;
      }

      const updated = await db.saveProfile({
        user_id,
        department: department || 'Computer Science',
        semester: Number(semester) || 1,
        attendance: Number(attendance) || 100,
        cgpa: Number(cgpa) || 8.0,
        weak_subject: weak_subject || 'None',
        strong_subject: strong_subject || 'None',
        learning_goal: learning_goal || 'General Learning',
        preferred_study_time: preferred_study_time || 'Day',
      });

      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Module 3 & 4: Digital Twin Memory & AI Academic Advisor
  app.get('/api/chat/:userId', async (req, res) => {
    try {
      const chatHistory = await db.getChatHistory(req.params.userId);
      res.json(chatHistory);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/chat/clear', async (req, res) => {
    try {
      const { user_id } = req.body;
      if (!user_id) {
         res.status(400).json({ error: 'User ID is required' });
         return;
      }
      await db.clearChatHistory(user_id);
      res.json({ message: 'Conversation memory cleared successfully.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/chat', async (req, res) => {
    try {
       const { user_id, question } = req.body;
       if (!user_id || !question) {
          res.status(400).json({ error: 'User ID and question are required' });
          return;
       }

       // Check for Gemini SDK and API key lazy init
       let gemini;
       try {
         gemini = getGeminiClient();
       } catch (geminiError: any) {
          res.status(400).json({ 
           error: 'Gemini Key Missing', 
           message: geminiError.message 
         });
         return;
       }

       // 1. Retrieve Student Academic Profile & Extras
       const profile = await db.getProfileByUserId(user_id);
       const student = await db.getUserById(user_id);
       const studentName = student ? student.name : 'Student';

       // Retrieve mood
       const moodLogs = await db.getMoodTrackerByStudent(user_id);
       const currentMood = moodLogs.length > 0 ? moodLogs[moodLogs.length - 1].mood : 'Normal';

       // Retrieve career goal
       const roadmaps = await db.getCareerRoadmapsByStudent(user_id);
       const careerGoal = roadmaps.length > 0 ? roadmaps[roadmaps.length - 1].career_goal : 'Software Engineer';

       // Retrieve topic progress
       const progressList = await db.getProgress(user_id);
       const progressSummary = progressList.map(p => `${p.subject}: ${p.completion_percentage}% completed`).join(', ') || 'No topics logged yet';

       // 2. Retrieve Chat History
       const previousChats = (await db.getChatHistory(user_id)).slice(-4); // Last 4 messages for context window size

       // 3. Build Prompt (Prompt Engineering incorporating TwinMind Digital Twin profile)
       let chatHistoryContext = '';
       if (previousChats.length > 0) {
         chatHistoryContext = previousChats
           .map((c) => `Student Question: ${c.question}\nYour Digital Twin Answer: ${c.response}`)
           .join('\n\n');
       } else {
         chatHistoryContext = 'No previous conversation history.';
       }

       const systemInstruction = `You are TwinMind AI, the student's personalized Digital Twin academic advisor.
Your goal is to act as an advanced academic tutor who knows the student thoroughly.
Instead of giving general chatbot answers, you MUST tailor every single response specifically to this student's profile, goals, strengths, weaknesses, and current psychological state.

--- Student Digital Profile ---
Student Name: ${studentName}
Department: ${profile.department}
Semester: ${profile.semester}
Attendance Rate: ${profile.attendance}% ${profile.attendance < 75 ? '(CAUTION: Below 75% attendance criteria. Advise them to prioritize attendance!)' : ''}
Current Cumulative GPA: ${profile.cgpa}/10.0
Weak Subject: ${profile.weak_subject}
Strong Subject: ${profile.strong_subject}
Primary Learning Goal: ${profile.learning_goal}
Preferred Study Hours: ${profile.preferred_study_time}

--- Advanced Profile Context ---
Current Mood / Motivation State: ${currentMood} (Adapt your tone. If stressed or tired, be gentle and offer relaxing hacks. If happy or normal, encourage peak productivity!)
Target Career Goal: ${careerGoal} (Relate concept examples to this career domain whenever possible!)
Current Subject Progress Logs: ${progressSummary}

--- Instructions for Response ---
- Always personalize your answers using the student's context.
- Keep responses highly actionable, academically rigorous, yet friendly and motivating.
- Give concrete solutions. For example, if explaining a concept, make an analogy related to their strong subject, department, or target career: "${careerGoal}".
- If they ask about weak subjects, explain elements simply and provide a mini study hack.
- Since attendance is ${profile.attendance}%, ${profile.attendance < 75 ? 'remind them gently that they should be attending classes to catch up on ' + profile.weak_subject + '.' : 'compliment their excellent dedication to attendance!'}
- Format your response in clean Markdown with clear headers, bullet points, and code blocks where appropriate.
- Keep the response concise but deeply insightful (target around 150-250 words unless detailed explanation is required).`;

       const prompt = `--- Previous Chats Memory ---
${chatHistoryContext}

--- Current Question from ${studentName} ---
Question: "${question}"

Please provide your tailored response:`;

       // Call Google Gemini API
       const response = await gemini.models.generateContent({
         model: 'gemini-3.5-flash',
         contents: prompt,
         config: {
           systemInstruction: systemInstruction,
           temperature: 0.7,
         },
       });

       const aiResponse = response.text || 'Sorry, I am unable to generate a response at this moment. Please try again.';

       // Save interaction into DB
       const savedChat = await db.addChat(user_id, question, aiResponse);

       res.json(savedChat);
    } catch (err: any) {
       console.error('Gemini Chat API Error:', err);
       res.status(500).json({ error: 'Failed to generate personalized AI response', details: err.message });
    }
  });

  // Module 5: Smart Study Planner (Gemini-powered personalized scheduler!)
  app.get('/api/plans/:userId', async (req, res) => {
    try {
      const plans = await db.getStudyPlans(req.params.userId);
      res.json(plans);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/plans', async (req, res) => {
    try {
      const { user_id, task, priority, deadline } = req.body;
      if (!user_id || !task) {
         res.status(400).json({ error: 'User ID and task are required' });
         return;
      }

      const plan = await db.createStudyPlan({
        user_id,
        task,
        priority: priority || 'Medium',
        deadline: deadline || new Date().toISOString().split('T')[0],
      });

      res.json(plan);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/plans/:planId', async (req, res) => {
    try {
      const { status } = req.body;
      if (!status || (status !== 'Pending' && status !== 'Completed')) {
         res.status(400).json({ error: 'Status must be Pending or Completed' });
         return;
      }

      const updated = await db.updateStudyPlan(req.params.planId, status);
      if (!updated) {
         res.status(404).json({ error: 'Study plan task not found' });
         return;
      }

      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/plans/:planId', async (req, res) => {
    try {
      const deleted = await db.deleteStudyPlan(req.params.planId);
      if (!deleted) {
         res.status(404).json({ error: 'Study plan task not found' });
         return;
      }
      res.json({ message: 'Task deleted successfully' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Automatically generate an entire study schedule using Gemini AI!
  app.post('/api/generate-plan', async (req, res) => {
    try {
      const { user_id } = req.body;
      if (!user_id) {
         res.status(400).json({ error: 'User ID is required' });
         return;
      }

      let gemini;
      try {
        gemini = getGeminiClient();
      } catch (geminiError: any) {
         res.status(400).json({ error: 'Gemini Key Missing', message: geminiError.message });
         return;
      }

      const profile = await db.getProfileByUserId(user_id);
      const student = await db.getUserById(user_id);
      const studentName = student ? student.name : 'Student';

      const prompt = `You are an elite academic performance optimizer.
Generate a structured set of study tasks tailored for:
Name: ${studentName}
Department: ${profile.department}
Semester: ${profile.semester}
Attendance Rate: ${profile.attendance}%
Current CGPA: ${profile.cgpa}/10
Weakest Subject: ${profile.weak_subject}
Strongest Subject: ${profile.strong_subject}
Goal: ${profile.learning_goal}
Study Hours Preference: ${profile.preferred_study_time}

Based on this academic profile, generate exactly 3 highly specific study tasks that should be added to their study plan immediately.
One task must be dedicated to bridging gaps in their weak subject (${profile.weak_subject}).
One task should leverage their strength (${profile.strong_subject}) or aim towards their ultimate learning goal (${profile.learning_goal}).
One task should be a quick practice/revision task that respects their preferred study time (${profile.preferred_study_time}).

Format the output strictly as a JSON array of objects, containing:
1. "task": The specific, actionable description (e.g. "Review DBMS SQL Inner Joins and write 5 practice queries")
2. "priority": "High" or "Medium" or "Low"
3. "deadline": Date string in format YYYY-MM-DD (assume today's date is ${new Date().toISOString().split('T')[0]}, set deadlines within the next 3 days).

Do not include markdown wrapper ticks, code ticks, or any text other than the clean JSON array. Only reply with the JSON.`;

      const response = await gemini.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const responseText = response.text?.trim() || '[]';
      const tasks = JSON.parse(responseText);

      const addedPlans = [];
      if (Array.isArray(tasks)) {
        for (const t of tasks) {
          const p = await db.createStudyPlan({
            user_id,
            task: t.task,
            priority: t.priority || 'Medium',
            deadline: t.deadline || new Date().toISOString().split('T')[0],
          });
          addedPlans.push(p);
        }
      }

      res.json({ message: 'Successfully generated and added study plan!', plans: addedPlans });
    } catch (err: any) {
      console.error('Plan Generation Error:', err);
      res.status(500).json({ error: 'Failed to generate study plan', details: err.message });
    }
  });

  // Module 7: Progress Dashboard (Subject level track list)
  app.get('/api/progress/:userId', async (req, res) => {
    try {
      const prog = await db.getProgress(req.params.userId);
      res.json(prog);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/progress', async (req, res) => {
    try {
      const { user_id, subject, completion_percentage } = req.body;
      if (!user_id || !subject) {
         res.status(400).json({ error: 'User ID and subject are required' });
         return;
      }

      const item = await db.saveProgress(user_id, subject, Number(completion_percentage) || 0);
      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/progress/:progressId', async (req, res) => {
    try {
      const deleted = await db.deleteProgress(req.params.progressId);
      if (!deleted) {
         res.status(404).json({ error: 'Progress item not found' });
         return;
      }
      res.json({ message: 'Progress item deleted successfully' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // --- MODULE 6: EXAM READINESS ANALYZER ---
  // ==========================================
  app.get('/api/exam-readiness/:userId', async (req, res) => {
    try {
      const list = await db.getExamReadinessByStudent(req.params.userId);
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/exam-readiness/generate', async (req, res) => {
    try {
      const { user_id, subject } = req.body;
      if (!user_id || !subject) {
        res.status(400).json({ error: 'User ID and subject are required' });
        return;
      }

      // Gather student data
      const profile = await db.getProfileByUserId(user_id);
      const student = await db.getUserById(user_id);
      const studentName = student ? student.name : 'Student';
      const plans = (await db.getStudyPlans(user_id)).filter(p => p.task.toLowerCase().includes(subject.toLowerCase()));
      const progressList = (await db.getProgress(user_id)).filter(p => p.subject.toLowerCase() === subject.toLowerCase());
      const completedPlans = plans.filter(p => p.status === 'Completed').length;
      const totalPlans = plans.length;
      const progressPercentage = progressList.length > 0 ? progressList[0].completion_percentage : 0;

      let score = 75; // fallback
      let recommendation = '';

      try {
        const gemini = getGeminiClient();
        const prompt = `You are TwinMind AI. Generate an Exam Readiness Analysis for ${studentName} on the subject: "${subject}".
        
        --- Academic Profile Context ---
        Subject: ${subject}
        Attendance Rate in general: ${profile.attendance}%
        CGPA: ${profile.cgpa}/10.0
        Weak Subject: ${profile.weak_subject}
        Strong Subject: ${profile.strong_subject}
        Topic Progress Percentage for this subject: ${progressPercentage}%
        Completed Study Tasks for this subject: ${completedPlans}/${totalPlans}
        
        --- Response Requirements ---
        Return a JSON object with EXACTLY the following structure (no extra wrapping markdown blocks, just the raw JSON or a JSON codeblock):
        {
          "score": <number between 0 and 100 representing readiness based on completion, attendance, and CGPA>,
          "recommendation": "<Markdown string containing a beautiful personalized analysis of their exam readiness, highlighting any risk areas (like attendance under 75% or low progress) and providing 3 highly targeted revision tips with realistic exam practice tasks. Keep recommendations under 180 words.>"
        }`;

        const response = await gemini.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        const parsed = JSON.parse(response.text?.trim() || '{}');
        score = typeof parsed.score === 'number' ? parsed.score : 70;
        recommendation = parsed.recommendation || 'No recommendation generated.';
      } catch (geminiError: any) {
        console.warn('Gemini Readiness generation failed, using mock advisor fallback:', geminiError.message);
        // Fallback advisor calculation
        score = Math.min(100, Math.max(30, Math.round(
          (progressPercentage * 0.4) + 
          (profile.attendance * 0.3) + 
          (profile.cgpa * 3) + 
          (completedPlans / (totalPlans || 1) * 10)
        )));
        
        recommendation = `### Fallback Digital Twin Diagnostic for **${subject}**
Your TwinMind Digital Twin profile indicates an exam readiness of **${score}%** based on cached statistics.

- **Topic Coverage:** You have logged **${progressPercentage}%** completion of ${subject} topics.
- **Attendance Checklist:** General attendance is at **${profile.attendance}%**. ${profile.attendance < 75 ? '⚠️ Warning: This is below the required 75% threshold. Attendance must be boosted!' : '✅ Attendance criteria met.'}
- **Actionable Advice:**
  1. Complete any pending tasks in your Study Planner for ${subject}.
  2. Take the **Daily Challenge** in DBMS to strengthen weak concepts.
  3. Spend 30 minutes reading structured lecture slides.`;
      }

      const item = await db.saveExamReadiness(user_id, subject, score, recommendation);
      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // --- MODULE 7: AI WEEKLY ACADEMIC REPORT ---
  // ==========================================
  app.get('/api/weekly-report/:userId', async (req, res) => {
    try {
      const list = await db.getWeeklyReportsByStudent(req.params.userId);
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/weekly-report/generate', async (req, res) => {
    try {
      const { user_id } = req.body;
      if (!user_id) {
        res.status(400).json({ error: 'User ID is required' });
        return;
      }

      const profile = await db.getProfileByUserId(user_id);
      const student = await db.getUserById(user_id);
      const studentName = student ? student.name : 'Student';
      const plans = await db.getStudyPlans(user_id);
      const completedPlans = plans.filter(p => p.status === 'Completed').length;
      const progress = await db.getProgress(user_id);
      const progressSummary = progress.map(p => `${p.subject}: ${p.completion_percentage}%`).join(', ') || 'No topics logged yet';

      let reportSummary = '';

      try {
        const gemini = getGeminiClient();
        const prompt = `You are TwinMind AI, the personalized Academic Advisor. Write a comprehensive, highly insightful Weekly Academic Report (in elegant Markdown) for ${studentName}.
        
        --- Current Student Stats ---
        Department: ${profile.department} (Semester ${profile.semester})
        Attendance Rate: ${profile.attendance}%
        CGPA: ${profile.cgpa}/10.0
        Weak Subject: ${profile.weak_subject}
        Strong Subject: ${profile.strong_subject}
        Primary Study Goal: ${profile.learning_goal}
        Topic Progress Summary: ${progressSummary}
        Study Planner Task Completion: ${completedPlans}/${plans.length} tasks completed this semester.
        
        --- Content Specifications ---
        Your report must feature:
        1. **Executive Summary**: A warm, encouraging yet analytical assessment of this week's progress.
        2. **KPI Review**: Bullet points showing CGPA, Attendance safety, and Study Plan completion speed.
        3. **Strengths & Weaknesses**: Analyze why they excel at ${profile.strong_subject} and outline clear action items for ${profile.weak_subject}.
        4. **Personalized Academic Action Plan**: 3 concrete, micro-milestones for next week.
        
        Keep the tone professional, motivating, and incredibly tailored. Output in clean Markdown format with elegant headers. Under 250 words total.`;

        const response = await gemini.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
        });

        reportSummary = response.text || 'Unable to generate report content.';
      } catch (err: any) {
        console.warn('Gemini report generation failed, using fallback:', err.message);
        reportSummary = `### 📊 Weekly Academic Advisor Report for **${studentName}**
*Generated via TwinMind Offline Intelligence engine*

#### **1. Executive Summary**
This week, you maintained an active focus on your academic trajectory. Your primary study goal is **"${profile.learning_goal}"**, which matches well with your semester layout.

#### **2. Performance Key Indicators (KPIs)**
- **CGPA Stability:** **${profile.cgpa}/10.0** (Strong foundation)
- **Attendance Standing:** **${profile.attendance}%** ${profile.attendance < 75 ? '⚠️ Warning: Below 75% attendance threshold. Prioritize attending lectures!' : '✅ Good stand'}
- **Plan Progress:** Completed **${completedPlans} out of ${plans.length}** planned study blocks.

#### **3. Subject Deep-Dive**
- **Strengths:** Excelled in your strong subject, **${profile.strong_subject}**.
- **Weaknesses:** Additional hours are needed for **${profile.weak_subject}**. Currently, progress stands at: **${progressSummary}**.

#### **4. Action Plan for Next Week**
1. Boost topic completion for **${profile.weak_subject}** by at least 15%.
2. Complete at least 2 pending tasks in your Study Planner.
3. Solve 1 **Daily Challenge** to lock in core concept proficiency.`;
      }

      const item = await db.saveWeeklyReport(user_id, reportSummary);
      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // --- MODULE 8: MOOD & MOTIVATION ANALYZER ---
  // ==========================================
  app.get('/api/mood/:userId', async (req, res) => {
    try {
      const data = await db.getMoodTrackerByStudent(req.params.userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/mood', async (req, res) => {
    try {
      const { user_id, mood } = req.body;
      if (!user_id || !mood) {
        res.status(400).json({ error: 'User ID and mood are required' });
        return;
      }

      const profile = await db.getProfileByUserId(user_id);
      const student = await db.getUserById(user_id);
      const studentName = student ? student.name : 'Student';

      let recommendation = '';

      try {
        const gemini = getGeminiClient();
        const prompt = `You are TwinMind AI Academic Advisor. ${studentName} has reported feeling: **"${mood}"** today.
        
        Write a hyper-personalized motivational boost and customized academic advice.
        Match their emotional state:
        - If "Stressed" or "Tired": Give reassuring, soothing wellness advice, suggest 5-minute study intervals (Pomodoro), and outline a stress-busting academic tip.
        - If "Happy" or "Normal": Inspire them to take on their hardest subject (${profile.weak_subject}) right now, capitalize on their energy, and set a challenge.
        
        Address them by name, reference their weak subject (${profile.weak_subject}) and keep it friendly, empathetic, and under 120 words. Format with clean bullet points.`;

        const response = await gemini.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
        });
        recommendation = response.text || 'Keep pushing forward!';
      } catch (err: any) {
        if (mood === 'Stressed') {
          recommendation = `Hey ${studentName}, it is completely okay to feel stressed. Take a deep breath! 🧘‍♂️ Try using the 25-5 Pomodoro method. Focus on one small topic in ${profile.weak_subject} and then reward yourself. You got this!`;
        } else if (mood === 'Tired') {
          recommendation = `Hi ${studentName}, rest is just as important as studying. ☕ Don't push too hard today. Read a short revision cheat sheet rather than deep coding, and get 8 hours of sleep tonight. Your twin mind is looking out for you!`;
        } else {
          recommendation = `Awesome energy today, ${studentName}! 🚀 This is the perfect time to tackle your hardest tasks. Open your Study Planner and spend 30 minutes on **${profile.weak_subject}** while your brain is at peak focus!`;
        }
      }

      const item = await db.saveMoodTracker(user_id, mood, recommendation);
      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // --- MODULE 9: CAREER ROADMAP GENERATOR ---
  // ==========================================
  app.get('/api/career-roadmap/:userId', async (req, res) => {
    try {
      const data = await db.getCareerRoadmapsByStudent(req.params.userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/career-roadmap/generate', async (req, res) => {
    try {
      const { user_id, career_goal } = req.body;
      if (!user_id || !career_goal) {
        res.status(400).json({ error: 'User ID and career goal are required' });
        return;
      }

      const profile = await db.getProfileByUserId(user_id);
      const student = await db.getUserById(user_id);
      const studentName = student ? student.name : 'Student';

      let roadmap = '';

      try {
        const gemini = getGeminiClient();
        const prompt = `You are TwinMind AI, an expert career counselor. Generate a milestone-based academic and skill roadmap to help ${studentName} achieve their career goal: **"${career_goal}"**.
        
        --- Academic Profile ---
        Department: ${profile.department} (Semester ${profile.semester})
        CGPA: ${profile.cgpa}/10.0
        Strong Subject: ${profile.strong_subject}
        Weak Subject: ${profile.weak_subject}
        
        --- Roadmap Requirements ---
        Generate a detailed step-by-step path structured into:
        - **Phase 1: Academic Foundation (Months 1-3)**: Core subjects to focus on (e.g., strengthening ${profile.weak_subject} using skills from ${profile.strong_subject}).
        - **Phase 2: Industry Tools & Tech Stack (Months 4-6)**: Specific developer tools, APIs, frameworks, or databases (like MySQL) to master.
        - **Phase 3: Portfolio Projects & Certification (Months 7-9)**: Suggest 2 practical project ideas tailored to "${career_goal}".
        - **Phase 4: Internship & Interview Prep (Months 10-12)**: Actions for resume building and placement preparation.
        
        Make it clean, structured in beautiful Markdown, highly actionable, and under 250 words total.`;

        const response = await gemini.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
        });
        roadmap = response.text || 'Unable to generate career roadmap.';
      } catch (err: any) {
        console.warn('Gemini roadmap generation failed, using fallback:', err.message);
        roadmap = `### 🗺️ Tailored Career Roadmap for **${career_goal}**
*Custom compiled based on your academic Profile*

#### **Phase 1: Academic Alignment (Months 1-3)**
- **Foundation:** Focus on core subjects in your ${profile.department} course layout.
- **Academic Recovery:** Allocate dedicated study slots to bolster **${profile.weak_subject}**, which provides structural foundation.
- **Leverage Strengths:** Apply analytical thinking from **${profile.strong_subject}** to complex topics.

#### **Phase 2: Core Tooling & Technical Skills (Months 4-6)**
- Learn relational database modeling (MySQL/PostgreSQL) and SQL queries.
- Build command of modern coding paradigms and algorithms.
- Complete 1 online course on Coursera/Udemy covering core tools for **${career_goal}**.

#### **Phase 3: Portfolio & Capstone Projects (Months 7-9)**
- **Project 1:** Build a personal full-stack application representing your target domain (using React, Node, and database tables).
- **Project 2:** Develop a digital system solving a problem in your department (${profile.department}).
- **Git Portfolio:** Host all source codes publicly on GitHub.

#### **Phase 4: Certification & Market Readiness (Months 10-12)**
- Solve at least 50 algorithmic coding challenges.
- Refine resume focusing on structural project achievements and CGPA of **${profile.cgpa}**.
- Apply for 3 relevant developer or analyst internships.`;
      }

      const item = await db.saveCareerRoadmap(user_id, career_goal, roadmap);
      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // --- MODULE 10: AI DAILY CHALLENGES ---
  // ==========================================
  app.get('/api/daily-challenge/:userId', async (req, res) => {
    try {
      const data = await db.getDailyChallengesByStudent(req.params.userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/daily-challenge/generate', async (req, res) => {
    try {
      const { user_id, subject } = req.body;
      if (!user_id || !subject) {
        res.status(400).json({ error: 'User ID and subject are required' });
        return;
      }

      let challengeData = '';

      try {
        const gemini = getGeminiClient();
        const prompt = `You are TwinMind AI. Generate an interactive 3-part study challenge for a student on the subject: "${subject}".
        
        The challenge MUST contain exactly:
        1. One MCQ question (with question text, 4 options, the correct option letter [A, B, C, or D], and a detailed explanation).
        2. One Coding problem (with title, problem statement, starter code template, sample input, and sample output).
        3. One Subjective theory question (with question text, and 3 key grading evaluation points).
        
        Return a JSON object matching exactly this schema (no extra wrapping markdown blocks, just raw JSON):
        {
          "mcq": {
            "question": "text",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correct_answer": "A",
            "explanation": "text"
          },
          "coding": {
            "title": "text",
            "problem_statement": "text",
            "starter_code": "text",
            "sample_input": "text",
            "sample_output": "text"
          },
          "subjective": {
            "question": "text",
            "key_evaluation_points": ["point 1", "point 2", "point 3"]
          }
        }`;

        const response = await gemini.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                mcq: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correct_answer: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ["question", "options", "correct_answer", "explanation"]
                },
                coding: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    problem_statement: { type: Type.STRING },
                    starter_code: { type: Type.STRING },
                    sample_input: { type: Type.STRING },
                    sample_output: { type: Type.STRING },
                  },
                  required: ["title", "problem_statement", "starter_code"]
                },
                subjective: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    key_evaluation_points: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ["question", "key_evaluation_points"]
                },
              },
              required: ["mcq", "coding", "subjective"]
            }
          }
        });

        challengeData = response.text || '';
      } catch (err: any) {
        console.warn('Gemini challenge generation failed, using fallback:', err.message);
        // Default interactive challenge for DBMS
        const fallbackObj = {
          mcq: {
            question: "Which of the following database normal forms guarantees no non-trivial functional dependencies except those on candidate keys?",
            options: [
              "A) 1st Normal Form (1NF)",
              "B) 2nd Normal Form (2NF)",
              "C) 3rd Normal Form (3NF)",
              "D) Boyce-Codd Normal Form (BCNF)"
            ],
            correct_answer: "D",
            explanation: "BCNF is a stronger version of 3NF. A relation is in BCNF if for every one of its non-trivial functional dependencies X -> Y, X is a superkey."
          },
          coding: {
            title: "SQL Query: Find High-Performing Students",
            problem_statement: "Write an SQL query to retrieve the names and CGPAs of students in the 'Computer Science' department who have a CGPA strictly greater than 8.5.",
            starter_code: "SELECT name, cgpa \nFROM students \nWHERE ...",
            sample_input: "Table: students (id, name, department, cgpa)\nRecords: (1, 'Prabhasasi', 'Computer Science', 9.2), (2, 'Raj', 'Mechanical', 8.8)",
            sample_output: "Prabhasasi | 9.2"
          },
          subjective: {
            question: "Explain the difference between a Primary Key and a Foreign Key in Relational Databases.",
            key_evaluation_points: [
              "A Primary Key uniquely identifies each row in a table and cannot contain NULL values.",
              "A Foreign Key establishes a referential constraint linking columns to a primary key of another table.",
              "A table can have only one Primary Key, but multiple Foreign Keys are allowed."
            ]
          }
        };
        challengeData = JSON.stringify(fallbackObj);
      }

      const item = await db.saveDailyChallenge(user_id, subject, challengeData, -1);
      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/daily-challenge/score', async (req, res) => {
    try {
      const { challenge_id, score } = req.body;
      if (!challenge_id) {
        res.status(400).json({ error: 'Challenge ID is required' });
        return;
      }
      const item = await db.updateDailyChallengeScore(challenge_id, Number(score));
      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // --- MODULE 11: SMART NOTIFICATIONS ---
  // ==========================================
  app.get('/api/notifications/:userId', async (req, res) => {
    try {
      const list = await db.getNotifications(req.params.userId);
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/notifications/read', async (req, res) => {
    try {
      const { notification_id } = req.body;
      const item = await db.markNotificationAsRead(notification_id);
      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/notifications/clear', async (req, res) => {
    try {
      const { user_id } = req.body;
      await db.clearAllNotifications(user_id);
      res.json({ message: 'All notifications cleared successfully' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/notifications/generate-smart', async (req, res) => {
    try {
      const { user_id } = req.body;
      if (!user_id) {
        res.status(400).json({ error: 'User ID is required' });
        return;
      }

      const profile = await db.getProfileByUserId(user_id);
      const student = await db.getUserById(user_id);
      const studentName = student ? student.name : 'Student';

      let alertText = '';

      try {
        const gemini = getGeminiClient();
        const prompt = `You are TwinMind AI. Generate one single highly actionable, short push-notification warning or study nudge (under 20 words) for ${studentName} based on:
        Attendance: ${profile.attendance}%
        CGPA: ${profile.cgpa}
        Weak subject: ${profile.weak_subject}
        
        If general attendance is under 75%, warn them. If low, recommend studying ${profile.weak_subject} right now.`;

        const response = await gemini.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
        });
        alertText = response.text?.trim() || 'Keep studying!';
      } catch (err) {
        if (profile.attendance < 75) {
          alertText = `⚠️ Warning: Your general attendance of ${profile.attendance}% is below 75%. Attend the next ${profile.weak_subject} lecture!`;
        } else {
          alertText = `🎯 Advisor challenge: Take 15 minutes today to practice normalization in your weak subject ${profile.weak_subject}!`;
        }
      }

      const item = await db.createNotification(user_id, alertText);
      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // --- MODULE 12: LEARNING RESOURCE RECOMMENDATION ---
  // ==========================================
  app.get('/api/learning-resources/:userId', async (req, res) => {
    try {
      const list = await db.getLearningResources(req.params.userId);
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/learning-resources/generate', async (req, res) => {
    try {
      const { user_id } = req.body;
      if (!user_id) {
        res.status(400).json({ error: 'User ID is required' });
        return;
      }

      const profile = await db.getProfileByUserId(user_id);
      let items: any[] = [];

      try {
        const gemini = getGeminiClient();
        const prompt = `You are TwinMind AI, the academic librarian. Generate 2 highly valuable learning resources for the student's weak subject: "${profile.weak_subject}".
        
        The resources must be actionable and real-looking.
        Return a JSON array of objects (no wrapping markdown):
        [
          {
            "subject": "${profile.weak_subject}",
            "title": "Specific Topic Video/Doc Title",
            "resource_type": "YouTube tutorials",
            "resource_link": "https://youtube.com/"
          }
        ]
        
        Values allowed for resource_type: 'YouTube tutorials', 'Documentation', 'Practice questions', 'Cheat sheets', 'Revision notes'`;

        const response = await gemini.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  subject: { type: Type.STRING },
                  title: { type: Type.STRING },
                  resource_type: { type: Type.STRING },
                  resource_link: { type: Type.STRING },
                },
                required: ["subject", "title", "resource_type", "resource_link"]
              }
            }
          }
        });

        items = JSON.parse(response.text || '[]');
      } catch (err: any) {
        console.warn('Gemini resource recommendation failed, using fallback:', err.message);
        items = [
          {
            subject: profile.weak_subject,
            title: `Mastering ${profile.weak_subject} Essentials & Cheatsheet`,
            resource_type: "Cheat sheets",
            resource_link: "https://en.wikipedia.org/wiki/Main_Page",
          },
          {
            subject: profile.weak_subject,
            title: `Top Practice Sets for ${profile.weak_subject} Midterms`,
            resource_type: "Practice questions",
            resource_link: "https://www.geeksforgeeks.org/",
          }
        ];
      }

      const saved: any[] = [];
      for (const item of items) {
        const r = await db.addLearningResource(user_id, item.subject, item.title, item.resource_type, item.resource_link);
        saved.push(r);
      }

      res.json(saved);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/learning-resources/:id', async (req, res) => {
    try {
      const deleted = await db.deleteLearningResource(req.params.id);
      res.json({ success: deleted });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- CLIENT SERVING ---

  // Serve static files in production, use Vite in development
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', async (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`[TwinMind Server] Running full-stack system on port ${port}...`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start TwinMind full-stack server:', error);
});
