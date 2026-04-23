import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { axiosInstance } from '../lib/axios';
import { useTranslation } from 'react-i18next';
import { Users as UsersIcon, Calendar as CalendarIcon, ShieldAlert as ShieldIcon, Trash2 as TrashIcon, Mail as MailIcon, BadgeCheck as BadgeIcon } from 'lucide-react';

const AdminPanel = () => {
   const { user, isCheckingAuth } = useAuthStore();
   const { t } = useTranslation();
   const [users, setUsers] = useState([]);
   const [events, setEvents] = useState([]);
   const [activeTab, setActiveTab] = useState('users');
   const [isLoading, setIsLoading] = useState(true);

   useEffect(() => {
     if (user?.role === 'admin') {
       fetchData();
     }
   }, [user]);

   const fetchData = async () => {
     try {
       setIsLoading(true);
       const [usersRes, eventsRes] = await Promise.all([
         axiosInstance.get('/admin/users'),
         axiosInstance.get('/admin/events')
       ]);
       setUsers(usersRes.data);
       setEvents(eventsRes.data);
     } catch (error) {
       console.error('Failed to fetch admin data', error);
     } finally {
       setIsLoading(false);
     }
   };

   const handleToggleStatus = async (id, status) => {
     try {
       await axiosInstance.patch(`/admin/events/${id}/status`, { status });
       setEvents(events.map(e => e.id === id ? { ...e, status } : e));
     } catch (err) {
       alert('Failed to update event status');
     }
   };

   if (isCheckingAuth) return <div className="min-h-screen pt-24 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div></div>;

   if (!user || user.role !== 'admin') {
      return (
         <div className="pt-24 min-h-screen pb-12 flex items-center justify-center">
           <div className="glass p-8 rounded-3xl text-center text-red-500 font-bold text-2xl flex items-center justify-center shadow-xl">
               <ShieldIcon className="h-10 w-10 mr-4" /> Unauthorized Access
           </div>
         </div>
      );
   }

   return (
      <div className="pt-24 min-h-screen pb-12 bg-gray-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
              <div>
                <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-2">{t('admin.panel')}</h1>
                <p className="text-gray-500 font-medium">System-wide management and oversight.</p>
              </div>
              <div className="flex bg-gray-100 dark:bg-gray-800/50 p-1.5 rounded-2xl border border-gray-200 dark:border-gray-700">
                 <button 
                   onClick={() => setActiveTab('users')}
                   className={`flex items-center px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'users' ? 'bg-white dark:bg-gray-700 text-primary shadow-lg ring-1 ring-black/5' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                 >
                    <UsersIcon className="mr-2 h-5 w-5" /> Users
                 </button>
                 <button 
                   onClick={() => setActiveTab('events')}
                   className={`flex items-center px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'events' ? 'bg-white dark:bg-gray-700 text-primary shadow-lg ring-1 ring-black/5' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                 >
                    <CalendarIcon className="mr-2 h-5 w-5" /> Events
                 </button>
              </div>
           </div>

           {isLoading ? (
             <div className="flex justify-center py-20">
               <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
             </div>
           ) : (
             <div className="glass rounded-[2rem] overflow-hidden border border-gray-100 dark:border-gray-800 shadow-2xl">
                {activeTab === 'users' ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50/50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-700">
                          <th className="px-8 py-5 text-xs font-black uppercase tracking-widest text-gray-400">User</th>
                          <th className="px-8 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Role</th>
                          <th className="px-8 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Joined</th>
                          <th className="px-8 py-5 text-xs font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {users.map(u => (
                          <tr key={u.id} className="hover:bg-gray-50/30 dark:hover:bg-gray-800/30 transition-colors group">
                            <td className="px-8 py-5">
                              <div className="flex items-center">
                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold mr-4">
                                  {u.name ? u.name[0] : '?'}
                                </div>
                                <div>
                                  <div className="font-bold text-gray-900 dark:text-white">{u.name}</div>
                                  <div className="text-sm text-gray-500 flex items-center"><MailIcon className="h-3 w-3 mr-1" /> {u.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <span className={`px-3 py-1 rounded-full text-xs font-black tracking-wide uppercase ${u.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' : u.role === 'organizer' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'}`}>
                                {u.role}
                              </span>
                            </td>
                            <td className="px-8 py-5 text-gray-500 dark:text-gray-400 font-medium">
                              {new Date(u.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-8 py-5 text-right">
                              <button className="p-2 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                                <TrashIcon className="h-5 w-5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50/50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-700">
                          <th className="px-8 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Event</th>
                          <th className="px-8 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Organizer</th>
                          <th className="px-8 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Status</th>
                          <th className="px-8 py-5 text-xs font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {events.map(e => (
                          <tr key={e.id} className="hover:bg-gray-50/30 dark:hover:bg-gray-800/30 transition-colors group">
                            <td className="px-8 py-5">
                              <div className="flex items-center">
                                <div className="h-10 w-12 rounded-lg bg-gray-100 dark:bg-gray-700 mr-4 overflow-hidden shadow-sm">
                                  {e.image && <img src={`http://localhost:8000/storage/${e.image}`} className="w-full h-full object-cover" />}
                                </div>
                                <div className="font-bold text-gray-900 dark:text-white line-clamp-1">{e.title}</div>
                              </div>
                            </td>
                            <td className="px-8 py-5 font-medium text-gray-600 dark:text-gray-400">
                              {e.organizer?.name || 'Unknown'}
                            </td>
                            <td className="px-8 py-5">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-wide uppercase ${e.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : e.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'}`}>
                                {e.status}
                              </span>
                            </td>
                            <td className="px-8 py-5 text-right space-x-2">
                              {e.status === 'pending' && (
                                <div className="flex gap-2 justify-end">
                                  <button 
                                    onClick={() => handleToggleStatus(e.id, 'active')}
                                    className="px-3 py-1 bg-green-500 text-white rounded-lg text-xs font-bold hover:bg-green-600 transition-colors"
                                  >
                                    Approve
                                  </button>
                                  <button 
                                    onClick={() => handleToggleStatus(e.id, 'rejected')}
                                    className="px-3 py-1 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600 transition-colors"
                                  >
                                    Reject
                                  </button>
                                </div>
                              )}
                              <button className="p-2 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                                <TrashIcon className="h-5 w-5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
             </div>
           )}
        </div>
      </div>
   );
};

export default AdminPanel;
