import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useState, useEffect } from 'react';

// Pages
import Login from './pages/Login';
import PatientDashboard from './pages/PatientDashboard';
import PatientUpload from './pages/PatientUpload';
import PatientTimeline from './pages/PatientTimeline';
import DoctorDashboard from './pages/DoctorDashboard';
import DoctorPatientView from './pages/DoctorPatientView';
import Onboarding from './pages/Onboarding';

// Components
import Navbar from './components/Navbar';

function ProtectedRoute({ children, role }: { children: React.ReactNode, role?: 'patient' | 'doctor' }) {
  const [user, loading] = useAuthState(auth);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [onboarded, setOnboarded] = useState<boolean>(false);
  const [checkingRole, setCheckingRole] = useState(true);

  useEffect(() => {
    async function checkRole() {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserRole(userDoc.data().role);
            setOnboarded(userDoc.data().onboarded || false);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
        }
      }
      setCheckingRole(false);
    }
    if (!loading) {
      if (user) checkRole();
      else setCheckingRole(false);
    }
  }, [user, loading]);

  if (loading || checkingRole) return <div className="flex items-center justify-center h-screen font-sans">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  if (userRole && !onboarded && window.location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" />;
  }

  if (role && userRole !== role) {
    return <Navigate to={userRole === 'patient' ? '/patient/dashboard' : '/doctor/dashboard'} />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 font-sans">
        <Navbar />
        <main className="container mx-auto px-4 pb-20 pt-4">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/onboarding" element={
              <ProtectedRoute>
                <Onboarding />
              </ProtectedRoute>
            } />
            
            {/* Patient Routes */}
            <Route path="/patient/dashboard" element={
              <ProtectedRoute role="patient">
                <PatientDashboard />
              </ProtectedRoute>
            } />
            <Route path="/patient/upload" element={
              <ProtectedRoute role="patient">
                <PatientUpload />
              </ProtectedRoute>
            } />
            <Route path="/patient/timeline" element={
              <ProtectedRoute role="patient">
                <PatientTimeline />
              </ProtectedRoute>
            } />

            {/* Doctor Routes */}
            <Route path="/doctor/dashboard" element={
              <ProtectedRoute role="doctor">
                <DoctorDashboard />
              </ProtectedRoute>
            } />
            <Route path="/doctor/patient/:id" element={
              <ProtectedRoute role="doctor">
                <DoctorPatientView />
              </ProtectedRoute>
            } />

            {/* Default Route */}
            <Route path="/" element={<Navigate to="/login" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
