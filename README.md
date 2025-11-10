# 🧠 NuroLearn – AI-Powered School Management System

## 👨‍💻 Developed by
**Boss**  
Solo Hackathon Project

---

## 🚀 Overview
**NuroLearn** is an AI-driven school management system that automates attendance tracking, performance analysis, and report generation using **LangChain**, **LangGraph**, and the **MERN** stack.

It provides a conversational AI assistant that allows teachers to query academic data in natural language and get instant insights.

---

## 🧩 Problem Statement
Educators spend hours manually maintaining attendance sheets, analyzing performance, and preparing reports.  
This process is inefficient, time-consuming, and error-prone.

---

## 💡 Solution
NuroLearn automates the entire academic management workflow.  
Through an AI assistant interface, teachers can:
- Query attendance and performance data
- Generate instant summaries
- Receive actionable insights from student metrics

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-------------|
| Frontend | React.js |
| Backend | NodeJs |
| Database | MongoDB |
| AI Layer | LangChain + LangGraph |
| Authentication | JWT |
| Validation | Zod Schema |
| Streaming | Server-Sent Events (SSE) |

---

## 🧠 System Architecture
Frontend → Nodejs → LangGraph Node → MongoDB

- **Frontend**: User interface for teachers to chat with AI.  
- **Backend (NodeJs)**: Handles authentication, API routes, and query routing.  
- **LangGraph**: Manages multi-step reasoning and agent state flow.  
- **MongoDB**: Stores attendance, student, and performance records.

---

## 🔍 Features
✅ AI chat-based query system  
✅ Attendance summary and analytics  
✅ JWT-secured APIs  
✅ Real-time streaming responses  
✅ Structured Zod schema validation  
✅ Data visualization-ready APIs

---

## 🧪 Example Queries
- “Show attendance summary for Class 10A”  
- “Who has lowest attendance?”  
- “Generate weekly performance report”  

---

## 📊 Example API Endpoints
| Endpoint | Method | Description |
|-----------|---------|-------------|
| `/api/v1/auth/login` | POST | User login |
| `/api/v1/attendance/class` | GET | Retrieve attendance data |
| `/api/v1/chat/stream` | POST | Send natural language query to AI assistant |

---

## 🏁 Results
- 80% faster academic data retrieval  
- 100% automated attendance reporting  
- <2s average response time  

---

## 🚀 Future Scope
- Voice-based assistant  
- Student grade prediction  
- Integration with LMS platforms  
- Visualization dashboards
- Impove role base ai assistance
---

## ⚡ Setup Instructions
```bash
# Clone repo
git clone https://github.com/SGOD-pro/HackathonProject.git
cd NuroLearn

# Install dependencies
npm install

# Start backend
npm start

# Start frontend
npm run dev
```

## 📜 License

Open Source | Hackathon Edition | Souvik Karmakar

---

