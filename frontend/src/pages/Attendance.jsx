import { useEffect, useState, useTransition } from 'react';

import { CalenderIcon, Save, CheckCircle, XCircle } from '../components/Icons';
import './Attendance.css';
import { useDashboard } from '../contexts/DashboardContext';
import { useAuth } from '../contexts/AuthContext';

function Attendance() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const { loading, attendance, fetchAttendance, fetchClasses, classes, markAttendance } = useDashboard();
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [students, setStudents] = useState(attendance || []);

  const toggleStatus = (id) => {
    setStudents(prev=> prev.map(student =>
      student._id === id
        ? { ...student, status: student.status === 'present' ? 'absent' : 'present' }
        : student
    ));
  };

  const handleSaveAttendance = async () => {
    setSaving(true);
    setSuccessMessage('');
    try {
      await markAttendance(selectedClass, students)
      console.log("Saving attendance", selectedClass, students)

      // const attendanceData = {
      //   date: selectedDate,
      //   records: students.map(s => ({ studentId:s._id, status: s.status })),
      // };

      setSuccessMessage('Attendance saved successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error saving attendance:', error);
    } finally {
      setSaving(false);
    }
  };

  const presentCount = students?.filter(s => s.status === 'present').length;
  const attendancePercentage = ((presentCount / students?.length) * 100).toFixed(1);
  const [isPending, startTransition] = useTransition()
  useEffect(() => {
    if (classes) {
      return;
    }
    startTransition(async () => {
      await fetchClasses()
    })
  }, [])
  useEffect(() => {
    setSelectedClass(classes[0]?._id)
  }, [classes]);
  useEffect(() => {
    setStudents(attendance)
  }, [attendance])

  useEffect(() => {
    if (selectedClass || classes[0]?._id) {
      startTransition(async () => {
        await fetchAttendance(selectedClass || classes[0]?._id, selectedDate)
      })
    }
  }, [classes, selectedDate, selectedClass])
  
  return (
    <div className="attendance-page">
      <div className="attendance-header">
        <div>
          <h1>Mark Attendance</h1>
          {isPending ?
            <div className="">Loading...</div> :
            <select name="" id="" onChange={(e) => setSelectedClass(e.target.value)}>
              {classes?.map((c, i) => (
                <option value={c._id} key={i}>{c.name}</option>
              ))}
            </select>}
          {/* <p>Class 10-A | Total Students: {students.length}</p> */}
        </div>
        <div className="date-selector">
          <CalenderIcon size={20} />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      <div className="attendance-stats">
        <div className="stat-box present">
          <CheckCircle size={24} />
          <div>
            <span className="stat-number">{presentCount}</span>
            <span className="stat-label">Present</span>
          </div>
        </div>
        <div className="stat-box absent">
          <XCircle size={24} />
          <div>
            <span className="stat-number">{(students?.length || 0) - presentCount}</span>
            <span className="stat-label">Absent</span>
          </div>
        </div>
        <div className="stat-box percentage">
          <div>
            <span className="stat-number">{attendancePercentage}%</span>
            <span className="stat-label">Attendance Rate</span>
          </div>
        </div>
      </div>

      {successMessage && (
        <div className="success-banner">
          <CheckCircle size={20} />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="attendance-table-container">
        <table className="attendance-table">
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Student Name</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {students?.map(student => (
              <tr key={student._id}>
                <td>{student.rollNo}</td>
                <td>{student.name}</td>
                <td>
                  <span className={`status-badge ${student.status}`}>
                    {student.status === 'present' ? 'Present' : 'Absent'}
                  </span>
                </td>
                <td>
                  <div className="toggle-buttons">
                    <button
                      className={`toggle-btn present ${student.status === 'present' ? 'active' : ''}`}
                      onClick={() => student.status !== 'present' && toggleStatus(student._id)}
                    >
                      <CheckCircle size={16} />
                    </button>
                    <button
                      className={`toggle-btn absent ${student.status === 'absent' ? 'active' : ''}`}
                      onClick={() => student.status !== 'absent' && toggleStatus(student._id)}
                    >
                      <XCircle size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="save-section">
        <button className="save-btn" onClick={handleSaveAttendance} disabled={saving}>
          <Save size={20} />
          <span>{saving ? 'Saving...' : 'Save Attendance'}</span>
        </button>
      </div>
    </div>
  );
}

export default Attendance;
