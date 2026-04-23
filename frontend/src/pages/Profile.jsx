import React, { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { axiosInstance } from '../lib/axios';
import { User, Mail, Lock, Loader2, CheckCircle } from 'lucide-react';

const Profile = () => {
  const { user, setUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    password: '',
    password_confirmation: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await axiosInstance.put('/me', formData);
      setUser(res.data);
      setMessage('Profile updated successfully!');
      setFormData({ ...formData, password: '', password_confirmation: '' });
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 min-h-screen pb-12 bg-gray-50 dark:bg-slate-900">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass p-8 rounded-[2.5rem] shadow-2xl border border-white/20">
          <div className="flex items-center mb-8">
            <div className="h-16 w-16 rounded-3xl bg-primary/20 flex items-center justify-center text-primary mr-6">
              <User className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-gray-900 dark:text-white">Profile Settings</h1>
              <p className="text-gray-500 font-medium">Manage your personal information and security.</p>
            </div>
          </div>

          {message && (
            <div className="mb-6 p-4 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-2xl flex items-center font-bold">
              <CheckCircle className="h-5 w-5 mr-2" /> {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 uppercase tracking-wider ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  className="w-full bg-gray-100/50 dark:bg-gray-800/50 border-none rounded-2xl py-4 pl-12 pr-4 dark:text-white outline-none focus:ring-2 ring-primary/20 transition-all font-medium"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 uppercase tracking-wider ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  className="w-full bg-gray-100/50 dark:bg-gray-800/50 border-none rounded-2xl py-4 pl-12 pr-4 dark:text-white outline-none focus:ring-2 ring-primary/20 transition-all font-medium"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 uppercase tracking-wider ml-1">About / Bio</label>
              <textarea
                className="w-full bg-gray-100/50 dark:bg-gray-800/50 border-none rounded-2xl py-4 px-4 dark:text-white outline-none focus:ring-2 ring-primary/20 transition-all font-medium resize-none"
                rows={3}
                placeholder="Tell users about yourself or your organization..."
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              ></textarea>
            </div>

            <hr className="border-gray-100 dark:border-gray-800" />
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Change Password</h3>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 uppercase tracking-wider ml-1">New Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                <input
                  type="password"
                  autoComplete="new-password"
                  className="w-full bg-gray-100/50 dark:bg-gray-800/50 border-none rounded-2xl py-4 pl-12 pr-4 dark:text-white outline-none focus:ring-2 ring-primary/20 transition-all font-medium"
                  placeholder="Leave blank to keep current"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 uppercase tracking-wider ml-1">Confirm New Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                <input
                  type="password"
                  autoComplete="new-password"
                  className="w-full bg-gray-100/50 dark:bg-gray-800/50 border-none rounded-2xl py-4 pl-12 pr-4 dark:text-white outline-none focus:ring-2 ring-primary/20 transition-all font-medium"
                  placeholder="Confirm your new password"
                  value={formData.password_confirmation}
                  onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-5 bg-primary text-white rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:bg-primary-focus transition-all group active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin h-6 w-6 mx-auto" /> : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
