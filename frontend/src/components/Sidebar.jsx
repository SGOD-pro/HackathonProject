import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CalenderIcon, BookOpen, Bot, Shield } from '../components/Icons';
import './Sidebar.css';
import { useAuth } from '../contexts/AuthContext';

function Sidebar({ isOpen }) {
    const { user } = useAuth();
    
    const role = user?.role || null
    const navItems = [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/attendance', label: 'Attendance', icon: CalenderIcon, roles: ['teacher', 'admin'] },
        { path: '/curriculum', label: 'Curriculum', icon: BookOpen, roles: ['teacher', 'admin'] },
        { path: '/ai-assistant', label: 'AI Assistant', icon: Bot },
        { path: '/admin', label: 'Admin', icon: Shield, roles: ['admin'] },
    ];

    const filteredItems = navItems.filter(
        item => !item.roles || item.roles.includes(role)
    );

    return (
        <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
            <nav className="sidebar-nav">
                {filteredItems.map(item => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    >
                        <div className="">
                            <item.icon size={20} />
                        </div>
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}

export default Sidebar;
