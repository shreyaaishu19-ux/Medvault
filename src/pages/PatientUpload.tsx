import React, { useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db, storage, handleFirestoreError, OperationType } from '../lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Upload, FileText, Activity, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';

export default function PatientUpload() {
  const [user] = useAuthState(auth);
  const [type, setType] = useState<'prescription' | 'report'>('prescription');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !file) return;

    setUploading(true);
    try {
      const fileName = `${Date.now()}_${file.name}`;
      const storageRef = ref(storage, `records/${user.uid}/${fileName}`);
      
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);

      try {
        await addDoc(collection(db, 'records'), {
          patientId: user.uid,
          fileURL: url,
          fileName: file.name,
          type,
          createdAt: serverTimestamp(),
        });

        setSuccess(true);
        setTimeout(() => navigate('/patient/timeline'), 2000);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'records');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-xl shadow-sm border border-slate-100">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <h1 className="text-2xl font-bold text-slate-900">Upload Record</h1>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-6 rounded-3xl shadow-xl shadow-slate-100 border border-slate-100"
      >
        {success ? (
          <div className="text-center py-10">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10 text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Upload Successful!</h2>
            <p className="text-slate-500 mt-2">Your record has been saved securely.</p>
          </div>
        ) : (
          <form onSubmit={handleUpload} className="space-y-6">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase mb-3 block px-1">Record Type</label>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  type="button"
                  onClick={() => setType('prescription')}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${type === 'prescription' ? 'bg-blue-50 border-blue-600 text-blue-600' : 'bg-slate-50 border-transparent text-slate-500'}`}
                >
                  <FileText className="w-6 h-6" />
                  <span className="font-bold text-sm">Prescription</span>
                </button>
                <button 
                  type="button"
                  onClick={() => setType('report')}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${type === 'report' ? 'bg-blue-50 border-blue-600 text-blue-600' : 'bg-slate-50 border-transparent text-slate-500'}`}
                >
                  <Activity className="w-6 h-6" />
                  <span className="font-bold text-sm">Lab Report</span>
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase mb-3 block px-1">Choose File (PDF/Image)</label>
              <label className="flex flex-col items-center justify-center w-full min-h-[160px] border-2 border-dashed border-slate-200 rounded-3xl hover:bg-slate-50 transition-colors cursor-pointer group">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className={`w-10 h-10 mb-3 ${file ? 'text-blue-600' : 'text-slate-400 group-hover:text-blue-500'}`} />
                  <p className="mb-2 text-sm text-slate-700 font-medium">
                    {file ? file.name : <span className="text-slate-500">Click to upload or drag & drop</span>}
                  </p>
                  <p className="text-xs text-slate-400">PDF, JPG, PNG (Max. 10MB)</p>
                </div>
                <input 
                  type="file" 
                  className="hidden" 
                  accept=".pdf,image/*" 
                  onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                />
              </label>
            </div>

            <button 
              type="submit" 
              disabled={!file || uploading}
              className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${!file ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-blue-600 text-white shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95'}`}
            >
              {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Confirm Upload'}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
