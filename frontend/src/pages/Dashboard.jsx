import { useNavigate } from 'react-router-dom';
// import { getUserRole } from '../utils/auth';
import { Users, UserCheck, BookOpen, TrendingUp, CalenderIcon, Bot, FileText } from '../components/Icons';
import './Dashboard.css';
import { useAuth } from '../contexts/AuthContext';
import { useDashboard } from '../contexts/DashboardContext';

function Dashboard() {
  const navigate = useNavigate();
    const { user} = useAuth();
    const { stats, loading, fetchAllTeachers,teachers } = useDashboard();
  
  const role = user.role

  const statsArr = [
    { label: 'Total Students', value: stats.totalStudents, icon: Users, color: '#4ade80' },
    { label: 'Total Teachers', value: stats.totalTeachers, icon: UserCheck, color: '#60a5fa' },
    { label: "Today's Attendance", value: stats.todayAttendance||0, icon: TrendingUp, color: '#f59e0b' },
    { label: 'Active Classes', value: stats.activeClasses, icon: BookOpen, color: '#a78bfa' },
  ];

  const quickActions = [
    {
      title: 'Mark Attendance',
      description: 'Record student attendance for today',
      icon: CalenderIcon,
      path: '/attendance',
      color: '#4ade80',
      roles: ['teacher', 'admin'],
    },
    {
      title: 'AI Lesson Plan',
      description: 'Generate lesson plans with AI',
      icon: Bot,
      path: '/ai-assistant',
      color: '#60a5fa',
      roles: ['teacher', 'admin'],
    },
    {
      title: 'View Curriculum',
      description: 'Access curriculum and topics',
      icon: FileText,
      path: '/curriculum',
      color: '#f59e0b',
      roles: ['teacher', 'admin'],
    },
    {
      title: 'AI Assistant',
      description: 'Get help from AI copilot',
      icon: Bot,
      path: '/ai-assistant',
      color: '#a78bfa',
      roles: ['student'],
    },
  ];

  const filteredActions = quickActions.filter(
    action => !action.roles || action.roles.includes(role)
  );

  const getRoleTitle = () => {
    switch (role) {
      case 'teacher':
        return 'Teacher Dashboard';
      case 'student':
        return 'Student Dashboard';
      case 'admin':
        return 'Admin Dashboard';
      default:
        return 'Dashboard';
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>{getRoleTitle()}</h1>
        <p>Welcome back! Here's what's happening today.</p>
      </div>

      <div className="stats-grid">
        {statsArr.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: stat.color + '20',color: stat.color }}>
              <stat.icon size={28} />
            </div>
            <div className="stat-info">
              <p className="stat-label">{stat.label}</p>
              <h2 className="stat-value">{stat.value}</h2>
            </div>
          </div>
        ))}
      </div>

      <div className="quick-actions-section">
        <h2>Quick Actions</h2>
        <div className="quick-actions-grid">
          {filteredActions.map((action, index) => (
            <button
              key={index}
              className="action-card"
              onClick={() => navigate(action.path)}
            >
              <div className="action-icon" style={{ backgroundColor: action.color + '20' ,color: action.color}}>
                <action.icon size={32} />
              </div>
              <h3>{action.title}</h3>
              <p>{action.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
