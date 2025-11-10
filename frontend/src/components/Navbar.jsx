import { useNavigate } from 'react-router-dom';
// import { getUserData, clearAuthData } from '../utils/auth';
import { LogOut, GraduationCap, Menu } from '../components/Icons';
import './Navbar.css';
import { useAuth } from '../contexts/AuthContext';

function Navbar({ toggleSidebar }) {
    const navigate = useNavigate();
    // const userData = getUserData();
    const { user ,logout} = useAuth();

    const handleLogout = async() => {
        await logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="navbar-left">
                <button className="menu-toggle" onClick={toggleSidebar}>
                    <Menu size={24} />
                </button>
                <div className="navbar-logo">
                    <GraduationCap size={32} />
                    <h1>NuroLearn</h1>
                </div>
            </div>
            <div className="navbar-right">
                <div className="user-info">
                    <span className="user-name">{user?.email || 'User'}</span>
                    <span className="user-role">{user?.role || 'Guest'}</span>
                </div>
                <button className="logout-btn" onClick={handleLogout}>
                    <LogOut size={18} />
                    <span>Logout</span>
                </button>
            </div>
        </nav>
    );
}

export default Navbar;
