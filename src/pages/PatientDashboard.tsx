import React, { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'motion/react';
import { Upload, Clock, User, Share2, ToggleLeft, ToggleRight, CheckCircle, Info } from 'lucide-react';

export default function PatientDashboard() {
  const [user] = useAuthState(auth);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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

  const toggleSharing = async () => {
    if (!user || !userData) return;
    const newValue = !userData.isSharingEnabled;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        isSharingEnabled: newValue
      });
      setUserData({ ...userData, isSharingEnabled: newValue });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="text-center p-10">Loading Dashboard...</div>;
  if (!userData) return null;

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      {/* Profile Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-3xl shadow-xl shadow-slate-100 border border-slate-100"
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center">
            <User className="text-blue-600 w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{userData.name}</h2>
            <p className="text-slate-500 text-sm">Patient ID: {user?.uid.substring(0, 8)}...</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Blood Group</span>
            <span className="text-slate-900 font-bold">{userData.bloodGroup}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Age</span>
            <span className="text-slate-900 font-bold">{userData.age} yrs</span>
          </div>
        </div>
      </motion.div>

      {/* QR Code Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-100 border border-slate-100 text-center"
      >
        <div className="flex items-center justify-center mb-4">
          <div className="p-4 bg-white border-4 border-slate-50 rounded-2xl shadow-inner">
            <QRCodeSVG 
              value={`${window.location.origin}/doctor/patient/${user?.uid}`} 
              size={180}
              level="H"
              includeMargin={true}
            />
          </div>
        </div>
        <p className="text-slate-600 font-medium mb-1">Scan to View Records</p>
        <p className="text-slate-400 text-xs px-8">Point a doctor's camera at this QR code to instantly share your records.</p>
      </motion.div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <Link 
          to="/patient/upload"
          className="flex flex-col items-center justify-center bg-blue-600 p-6 rounded-3xl shadow-lg shadow-blue-200 text-white hover:bg-blue-700 transition-all active:scale-95"
        >
          <Upload className="w-8 h-8 mb-2" />
          <span className="font-bold">Upload Record</span>
        </Link>
        <Link 
          to="/patient/timeline"
          className="flex flex-col items-center justify-center bg-white p-6 rounded-3xl shadow-lg shadow-slate-100 border border-slate-100 text-slate-900 hover:bg-slate-50 transition-all active:scale-95"
        >
          <Clock className="w-8 h-8 mb-2 text-slate-400" />
          <span className="font-bold">View Timeline</span>
        </Link>
      </div>

      {/* Sharing Toggle */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className={`p-5 rounded-3xl border transition-all ${userData.isSharingEnabled ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${userData.isSharingEnabled ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <p className={`font-bold ${userData.isSharingEnabled ? 'text-emerald-900' : 'text-rose-900'}`}>
                Sharing: {userData.isSharingEnabled ? 'ENABLED' : 'DISABLED'}
              </p>
              <p className="text-xs opacity-60">Doctors {userData.isSharingEnabled ? 'can' : 'cannot'} view your data</p>
            </div>
          </div>
          <button 
            onClick={toggleSharing}
            className="focus:outline-none"
          >
            {userData.isSharingEnabled ? (
              <ToggleRight className="w-12 h-12 text-emerald-600" />
            ) : (
              <ToggleLeft className="w-12 h-12 text-rose-600" />
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
