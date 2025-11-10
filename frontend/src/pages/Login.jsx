import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { GraduationCap, Mail, Lock } from '../components/Icons';
import './LoginPage.css';

function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login, loading, user } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const data = await login(email, password);
            console.log(data)
            if (data.user.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            setError(`${err.message}. \nTry: teacher@demo.com / demo123`);
        }
    };
    return (
        <>
            <div className="login-header fixed">
                <div className="flex items-center">
                    <div >
                        <GraduationCap size={26} />
                    </div>
                    <h1>NuroLearn</h1>
                </div>
                <p>AI-Powered School Management</p>
            </div>

            <div className="login-page">
                <div className="login-card">
                    <h2>Login</h2>
                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="form-group">
                            <label>
                                <Mail size={18} />
                                <span>Email</span>
                            </label>
                            <input
                                type="email"
                                value={email}
                                disabled={loading}

                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>
                                <Lock size={18} />
                                <span>Password</span>
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={loading}
                                placeholder="Enter your password"
                                required
                            />
                        </div>

                        {error && <div className="error-message">{error}</div>}

                        <button type="submit" className="submit-btn" disabled={loading}>
                            {loading ? 'Logging in...' : 'Login'}
                        </button>
                    </form>

                    <div className="demo-info">
                        <p>Demo Credentials:</p>
                        <small>teacher@demo.com / demo123</small>
                        <small>student@demo.com / demo123</small>
                        <small>admin@demo.com / demo123</small>
                    </div>
                </div>
            </div>
        </>
    );
}

export default LoginPage;
