import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, getDoc, collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, User, ShieldAlert, FileText, Activity, ExternalLink, Calendar, MapPin, Droplet } from 'lucide-react';

export default function DoctorPatientView() {
  const { id } = useParams();
  const [patient, setPatient] = useState<any>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchPatientData() {
      if (!id) return;
      try {
        const patientDoc = await getDoc(doc(db, 'users', id));
        if (patientDoc.exists()) {
          const data = patientDoc.data();
          if (data.isSharingEnabled) {
            setPatient(data);
            // Fetch records
            const q = query(
              collection(db, 'records'),
              where('patientId', '==', id),
              orderBy('createdAt', 'desc')
            );
            const querySnapshot = await getDocs(q);
            setRecords(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
          } else {
            setError("ACCESS_DENIED");
          }
        } else {
          setError("NOT_FOUND");
        }
      } catch (err: any) {
        console.error(err);
        setError("UNAUTHORIZED");
      } finally {
        setLoading(false);
      }
    }
    fetchPatientData();
  }, [id]);

  if (loading) return <div className="text-center p-20 font-sans">Verifying patient access...</div>;

  if (error === "ACCESS_DENIED") {
    return (
      <div className="max-w-md mx-auto mt-20 text-center px-6">
        <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-white shadow-lg">
          <ShieldAlert className="w-10 h-10 text-rose-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Access Restricted</h2>
        <p className="text-slate-500 mb-8">This patient has disabled medical record sharing or has not authorized access.</p>
        <button 
          onClick={() => navigate('/doctor/dashboard')}
          className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold shadow-lg shadow-slate-200"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  if (error === "NOT_FOUND") {
    return (
      <div className="max-w-md mx-auto mt-20 text-center px-6">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Patient Not Found</h2>
        <p className="text-slate-500 mb-8">The patient ID provided does not match any MedVault records.</p>
        <button onClick={() => navigate('/doctor/dashboard')} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold">Back</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/doctor/dashboard')} className="p-2 bg-white rounded-xl shadow-sm border border-slate-100">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <h1 className="text-2xl font-bold text-slate-900">Patient Profile</h1>
      </div>

      {/* Patient Profile */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-6 rounded-3xl shadow-xl shadow-slate-100 border border-slate-100"
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center">
            <User className="text-blue-600 w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{patient.name}</h2>
            <div className="flex items-center gap-2 text-slate-400 text-sm mt-1">
              <MapPin className="w-3 h-3 text-slate-300" />
              <span className="truncate max-w-[200px]">{patient.address}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Age</span>
            <span className="text-slate-900 font-bold text-sm">{patient.age}y</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Gender</span>
            <span className="text-slate-900 font-bold text-sm tracking-tight">{patient.gender}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Blood</span>
            <span className="text-red-500 font-bold text-sm">{patient.bloodGroup}</span>
          </div>
        </div>
      </motion.div>

      {/* Records Timeline */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 px-2">Medical History</h3>
        
        {records.length === 0 ? (
          <div className="p-20 text-center text-slate-400 bg-white rounded-3xl border border-dashed border-slate-200">
            No medical records available for this patient.
          </div>
        ) : (
          records.map((record, index) => (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${record.type === 'prescription' ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600'}`}>
                  {record.type === 'prescription' ? <FileText className="w-6 h-6" /> : <Activity className="w-6 h-6" />}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 capitalize text-sm">{record.type}</h4>
                  <p className="text-slate-400 text-[11px] flex items-center gap-1 mt-1 font-medium">
                    <Calendar className="w-3 h-3" />
                    {record.createdAt?.toDate().toLocaleDateString()}
                  </p>
                </div>
              </div>
              <a 
                href={record.fileURL} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-bold text-xs hover:bg-blue-700 transition-all"
              >
                View
                <ExternalLink className="w-3 h-3" />
              </a>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
