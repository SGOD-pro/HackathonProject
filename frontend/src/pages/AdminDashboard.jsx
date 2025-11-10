import { useEffect, useState, useTransition } from 'react';
import { Users, GraduationCap, School, Plus } from '../components/Icons';
import './AdminDashboard.css';
import { useDashboard } from '../contexts/DashboardContext';
function AdminDashboard() {
  const { stats, loading, fetchAllTeachers, teachers } = useDashboard();

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    subjects: '',
    class: '',
  });

  // const [teachers, setTeachers] = useState([
  //   {
  //     id: 1,
  //     name: 'Priya Sharma',
  //     email: 'priya@school.com',
  //     class: '10-A',
  //     subjects: 'Mathematics, Physics',
  //   },
  //   {
  //     id: 2,
  //     name: 'Rahul Verma',
  //     email: 'rahul@school.com',
  //     class: '9-B',
  //     subjects: 'English, History',
  //   },
  //   {
  //     id: 3,
  //     name: 'Anita Kumar',
  //     email: 'anita@school.com',
  //     class: '8-C',
  //     subjects: 'Science, Biology',
  //   },
  // ]);

  const statsArr = [
    { label: 'Total Teachers', value: stats.totalTeachers, icon: Users, color: '#60a5fa' },
    { label: 'Total Students', value: stats.totalStudents, icon: GraduationCap, color: '#4ade80' },
    { label: 'Total Classes', value: stats.totalClasses, icon: School, color: '#f59e0b' },
  ];

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newTeacher = {
      id: teachers.length + 1,
      name: formData.name,
      email: formData.email,
      class: formData.class,
      subjects: formData.subjects,
    };

    //setTeachers([...teachers, newTeacher]);

    setFormData({
      name: '',
      email: '',
      password: '',
      subjects: '',
      class: '',
    });

    setShowForm(false);
    alert('Teacher created successfully!');
  };
  const [isPending, startTransition] = useTransition()
  useEffect(() => {
    if (teachers.length > 0) {
      return;
    }
    startTransition(async () => {
      await fetchAllTeachers()
    })
  }, [])
  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage teachers, students, and school operations</p>
        </div>    
        <button className="create-teacher-btn" onClick={() => setShowForm(!showForm)}>
          <Plus size={20} />
          <span>Create Teacher</span>
        </button>
      </div>

      <div className="admin-stats">

        {
          loading ?
            <>
              {Array.from({ length: 4 }, (_, index) => index + 1).map((_, index) => (
                <div key={index} className="admin-stat-card">
                  <div className="stat-icon" style={{ backgroundColor: '#4ade8020' }}>
                    <Users size={32} style={{ color: '#4ade80' }} />
                  </div>
                  <div className="stat-details">

                  </div>
                </div>
              ))}
            </>
            :
            <>
              {statsArr?.map((stat, index) => (
                <div key={index} className="admin-stat-card">
                  <div className="stat-icon" style={{ backgroundColor: stat.color + '20' }}>
                    <stat.icon size={32} style={{ color: stat.color }} />
                  </div>
                  <div className="stat-details">
                    <h2>{stat.value}</h2>
                    <p>{stat.label}</p>
                  </div>
                </div>
              ))}
            </>
        }
      </div>

      {showForm && (
        <div className="create-form-section">
          <h2>Create New Teacher</h2>
          <form onSubmit={handleSubmit} className="create-form">
            <div className="form-row">
              <div className="form-field">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter teacher's full name"
                  required
                />
              </div>
              <div className="form-field">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter email address"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Create password"
                  required
                />
              </div>
              <div className="form-field">
                <label>Class</label>
                <input
                  type="text"
                  name="class"
                  value={formData.class}
                  onChange={handleInputChange}
                  placeholder="e.g., 10-A"
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label>Subjects</label>
              <input
                type="text"
                name="subjects"
                value={formData.subjects}
                onChange={handleInputChange}
                placeholder="e.g., Mathematics, Physics"
                required
              />
            </div>

            <div className="form-actions">
              <button type="button" className="cancel-btn" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="submit-btn">
                Create Teacher
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="teachers-section">
        <h2>All Teachers</h2>
        <div className="teachers-table-container">
          <table className="teachers-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Class</th>
                <th>Subjects</th>
              </tr>
            </thead>
            {isPending ?
              <div className="">Loading....</div>
              :
              <tbody>
                {teachers.map(teacher => (
                  <tr key={teacher.id}>
                    <td>{teacher.name}</td>
                    <td>{teacher.email}</td>
                    <td>{teacher.class}</td>
                    <td>{teacher.subjects}</td>
                  </tr>
                ))}
              </tbody>}
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
