import React, { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { User, Search, QrCode, ArrowRight, UserPlus, ShieldPlus } from 'lucide-react';

export default function DoctorDashboard() {
  const [user] = useAuthState(auth);
  const [userData, setUserData] = useState<any>(null);
  const [patientId, setPatientId] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchData() {
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data());
        }
      }
      setLoading(false);
    }
    fetchData();
  }, [user]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim()}`);
    }
  };

  if (loading) return <div className="text-center p-10">Loading Dashboard...</div>;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-3xl shadow-xl shadow-slate-100 border border-slate-100"
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-100">
            <User className="text-white w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Dr. {userData?.name}</h2>
            <p className="text-blue-600 text-sm font-medium">{userData?.degree}</p>
          </div>
        </div>
        <div className="bg-slate-50 p-4 rounded-2xl">
          <div className="flex items-start gap-3">
            <ShieldPlus className="w-5 h-5 text-slate-400 mt-1" />
            <p className="text-sm text-slate-500 leading-relaxed">
              Welcome to your professional dashboard. Access patient records securely by entering their unique ID or scanning their QR code.
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white p-6 rounded-3xl shadow-xl shadow-slate-100 border border-slate-100"
      >
        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Search className="w-5 h-5 text-blue-600" />
          Access Patient Records
        </h3>
        
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Enter Patient ID (e.g. ab12...)"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none pr-32 font-mono text-sm"
            />
            <button 
              type="submit"
              className="absolute right-2 top-2 bottom-2 bg-blue-600 text-white px-6 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-all"
            >
              View
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          
          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-4 text-xs font-bold text-slate-300 uppercase">OR</span>
            </div>
          </div>

          <button 
            type="button"
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-200"
          >
            <QrCode className="w-6 h-6" />
            Scan Patient QR Code
          </button>
        </form>
      </motion.div>

      <div className="grid grid-cols-1 gap-4">
        <div className="p-6 bg-emerald-50 rounded-3xl border border-emerald-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
            <UserPlus className="text-emerald-600 w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-emerald-900">Recent Patients</h4>
            <p className="text-sm text-emerald-700 opacity-70">Access patients from your session history.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
