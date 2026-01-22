
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { UserProfile } from '../types';
import { Icons } from '../constants';

interface ProfileViewProps {
  profile: UserProfile;
  onUpdate: (profile: UserProfile) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ profile, onUpdate }) => {
  const [name, setName] = useState(profile.name);
  const [university, setUniversity] = useState(profile.university);
  const [avatar, setAvatar] = useState(profile.avatar);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!name.trim()) return alert("Please enter your name");
    onUpdate({ name, university, avatar });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-900 p-12 rounded-[3.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 max-w-xl mx-auto overflow-hidden relative"
    >
      <div className="absolute top-0 left-0 w-full h-32 bg-indigo-600/5 dark:bg-indigo-600/20" />
      
      <div className="flex flex-col items-center relative z-10">
        <div className="relative group cursor-pointer mb-8">
          <div className="w-40 h-40 rounded-[2.5rem] overflow-hidden border-[6px] border-white dark:border-slate-800 shadow-2xl transition-transform group-hover:scale-105">
            <img 
              src={avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${name || 'student'}`} 
              alt="Profile" 
              className="w-full h-full object-cover"
            />
          </div>
          <label className="absolute -bottom-2 -right-2 p-3 bg-indigo-600 text-white rounded-2xl shadow-xl cursor-pointer hover:bg-indigo-700 hover:scale-110 transition-all border-4 border-white dark:border-slate-900">
            <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
            <Icons.Plus className="w-5 h-5" />
          </label>
        </div>

        <div className="text-center mb-10">
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{name || "Your Identity"}</h2>
          <p className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.2em] text-[10px] mt-2">{university || "Academic Institution"}</p>
        </div>

        <div className="w-full space-y-6">
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500/20 rounded-2xl focus:ring-4 focus:ring-indigo-500/5 transition-all outline-none dark:text-white font-bold"
              placeholder="e.g. Rahul Sharma"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">University / College</label>
            <input 
              type="text" 
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500/20 rounded-2xl focus:ring-4 focus:ring-indigo-500/5 transition-all outline-none dark:text-white font-bold"
              placeholder="e.g. Delhi University"
            />
          </div>
          
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            className="w-full py-5 bg-indigo-600 text-white font-black uppercase tracking-widest text-xs rounded-[1.5rem] shadow-2xl shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 transition-all mt-6"
          >
            Update Pro Profile
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProfileView;
