import React, { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { User, MapPin, Award, Calendar, Droplet, UserCheck } from 'lucide-react';

export default function Onboarding() {
  const [user] = useAuthState(auth);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Form states
  const [formData, setFormData] = useState<any>({
    age: '',
    gender: '',
    bloodGroup: '',
    address: '',
    degree: '',
  });

  useEffect(() => {
    async function fetchData() {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUserData(data);
            if (data.onboarded) {
              navigate(data.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard');
            }
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
        }
      }
      setLoading(false);
    }
    fetchData();
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !userData) return;
    setSubmitting(true);

    try {
      let updateData: any = {
        onboarded: true,
        address: formData.address,
      };

      if (userData.role === 'patient') {
        updateData = {
          ...updateData,
          gender: formData.gender,
          bloodGroup: formData.bloodGroup,
          isSharingEnabled: true,
        };
        // Ensure age is a number if possible
        if (formData.age) {
          updateData.age = !isNaN(Number(formData.age)) ? Number(formData.age) : formData.age;
        }
      } else {
        updateData = {
          ...updateData,
          degree: formData.degree,
        };
      }

      await updateDoc(doc(db, 'users', user.uid), updateData);
      navigate(userData.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center p-10 font-sans">Loading Profile...</div>;

  return (
    <div className="max-w-md mx-auto mt-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-100 border border-slate-100"
      >
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Complete Your Profile</h2>
        <p className="text-slate-500 mb-8">Tell us more about yourself to set up MedVault.</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {userData?.role === 'patient' ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Age</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <input 
                      type="number" 
                      required
                      placeholder="25"
                      value={formData.age}
                      onChange={(e) => setFormData({...formData, age: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Gender</label>
                  <select 
                    required
                    value={formData.gender}
                    onChange={(e) => setFormData({...formData, gender: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Blood Group</label>
                <div className="relative">
                  <Droplet className="absolute left-3 top-3 w-4 h-4 text-red-400" />
                  <select 
                    required
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({...formData, bloodGroup: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="">Select Blood Group</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <textarea 
                    required
                    placeholder="Full residential address"
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px]"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Degree / Specialization</label>
                <div className="relative">
                  <Award className="absolute left-3 top-3 w-4 h-4 text-blue-400" />
                  <input 
                    type="text" 
                    required
                    placeholder="MBBS, MD - Cardiology"
                    value={formData.degree}
                    onChange={(e) => setFormData({...formData, degree: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Clinic / Hospital Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <textarea 
                    required
                    placeholder="Full workplace address"
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px]"
                  />
                </div>
              </div>
            </>
          )}

          <button 
            type="submit" 
            disabled={submitting}
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
          >
            {submitting ? 'Setting up...' : 'Start using MedVault'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
