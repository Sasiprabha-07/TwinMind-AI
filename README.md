# TwinMind AI: Personal Academic Digital Twin Advisor

TwinMind AI is an advanced, personalized Academic Digital Twin advisor that models a student's cognitive, behavioral, and psychological academic journey. Backed by the Google Gemini API, TwinMind monitors parameters like attendance levels, weak and strong subjects, current semester context, and CGPA to offer tailored real-time advice.

---

## How to Run This Project in VS Code (Local Machine)

Follow these simple steps to run this full-stack application on your own computer:

### Prerequisites
1. **Node.js**: Ensure you have Node.js (v18 or newer) installed. [Download Node.js](https://nodejs.org/).
2. **VS Code**: Install Visual Studio Code. [Download VS Code](https://code.visualstudio.com/).
3. **MySQL Database** (Optional, falls back to JSON): Ensure you have MySQL running locally or in the cloud.

---

### Step-by-Step Local Setup

#### Step 1: Open the Project in VS Code
1. Export/download the project ZIP file from the AI Studio settings menu.
2. Extract the folder.
3. Open VS Code, select **File > Open Folder**, and choose the extracted project folder.

#### Step 2: Install Dependencies
Open the VS Code Terminal (**Ctrl + `** or **View > Terminal**) and run:
```bash
npm install
```

#### Step 3: Configure Environment Variables
1. Create a file named `.env` in the root of the project folder.
2. Copy the contents of `.env.example` into `.env`.
3. Fill in your Gemini API Key:
```env
GEMINI_API_KEY="your_actual_gemini_api_key_here"
```
*(You can get a free Gemini API key from the Google AI Studio console).*

#### Step 4: Run the Development Server
In your terminal, start the Express server and Vite development bundler together by running:
```bash
npm run dev
```
The server will start running, typically available at:
👉 **`http://localhost:3000`**

---

## Connecting with a MySQL Database

TwinMind AI is designed with a hybrid database layer. By default, it uses high-speed local JSON files in the `/data` folder, but it can connect to a live MySQL database instantly!

### Option A: Direct Configuration through the Web UI (Easiest)
1. Open the application in your browser (`http://localhost:3000`).
2. Log in as a student (e.g., click **Quick Demo Login**).
3. At the top of the navbar, click the **"Local JSON Mode" / "MySQL Connected"** button.
4. Input your database credentials (Host, Username, Password, Database Name, and Port).
5. Click **Save & Test Connection**.
6. Once connected, click **"Migrate JSON Data to MySQL"** to transfer all your local profiles, chat history, and study plans to your MySQL database with one click!

### Option B: Setup Using Docker
If you have Docker installed, you can spin up a fully configured MySQL database in seconds:
```bash
docker run --name mysql-twin-db \
  -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=student_twin_db \
  -p 3306:3306 -d mysql:latest
```
Then use the database configuration panel in the web UI to connect!

### Option C: Manual MySQL CLI / phpMyAdmin Setup
1. Log in to your MySQL environment.
2. Run this query to create the database:
```sql
CREATE DATABASE IF NOT EXISTS student_twin_db;
```
3. Enter these credentials in your local `.env` file or in the in-app Database Settings modal:
```env
DB_HOST="localhost"
DB_PORT="3306"
DB_USER="root"
DB_PASSWORD="your_mysql_password_here"
DB_DATABASE="student_twin_db"
```
4. The application will automatically construct all 12 necessary tables (`users`, `student_profiles`, `chats`, `study_plans`, etc.) on startup!

---

## Production Build and Execution

To bundle the application for production deployment:

```bash
# Compile client and server bundles
npm run build

# Start the compiled production build
npm run start
```
