import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { axiosInstance } from '../lib/axios';
import { Loader2, Ticket, BarChart3, QrCode, Calendar, BadgeCheck, Trash2, Download } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { useNavigate } from 'react-router-dom';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = () => {
  const { user, isCheckingAuth } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [organizerEvents, setOrganizerEvents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (!user) return;
        
        if (user.role === 'user') {
          const res = await axiosInstance.get('/orders');
          setOrders(res.data);
        } else if (user.role === 'organizer' || user.role === 'admin') {
           try {
             const [eRes, aRes] = await Promise.all([
               axiosInstance.get('/my-events'),
               axiosInstance.get('/analytics')
             ]);
             setOrganizerEvents(eRes.data || []);
             setAnalytics(aRes.data || {});
           } catch (e) {
             console.log('Analytics/Events fetch error', e);
             setAnalytics({}); // Fallback to empty object instead of null to avoid property access crashes
           }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (!isCheckingAuth) fetchDashboardData();
  }, [user, isCheckingAuth]);

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await axiosInstance.delete(`/events/${id}`);
      setOrganizerEvents(organizerEvents.filter(e => e.id !== id));
    } catch (err) {
      alert('Failed to delete event');
    }
  };

  if (isCheckingAuth || loading) return <div className="min-h-screen pt-24 flex items-center justify-center"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>;

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="pt-24 min-h-screen pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">Welcome, {user?.name || 'User'}</h1>
          {(user?.role === 'organizer' || user?.role === 'admin') && (
            <div className="flex gap-4">
              <button 
                onClick={() => navigate('/events/new')}
                className="px-6 py-3 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/20 hover:bg-primary-focus transition-all active:scale-[0.98] cursor-pointer"
              >
                + Create Event
              </button>
              <button 
                onClick={() => navigate('/scanner')}
                className="flex items-center px-6 py-3 bg-gray-100 dark:bg-gray-800 rounded-2xl font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-all cursor-pointer"
              >
                 <QrCode className="mr-2 h-5 w-5" /> Scan QR
              </button>
            </div>
          )}
        </div>
        
        {(!user || user?.role === 'user') && (
          <div className="animate-in fade-in transition-all">
            <h2 className="text-2xl font-bold mb-6 flex items-center text-gray-800 dark:text-gray-200">
              <Ticket className="mr-3 h-6 w-6 text-primary" /> Your Tickets
            </h2>
            {orders.length === 0 ? (
              <div className="glass p-12 text-center text-gray-500 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-xl">
                <p className="text-xl mb-4 text-gray-400">No tickets found.</p>
                <button onClick={() => navigate('/')} className="px-8 py-3 rounded-2xl bg-primary text-white font-bold hover:bg-primary-focus transition-all active:scale-95 cursor-pointer">
                  Browse Events
                </button>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                 {orders.map(order => (
                    order.ticketInstances?.map((instance) => (
                      <div key={instance.id} className="glass p-6 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-800 hover:shadow-2xl transition-all group">
                        <div className="flex justify-between items-start mb-4">
                          <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                            <Ticket className="h-6 w-6" />
                          </div>
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${instance.is_used ? 'bg-gray-100 text-gray-500' : 'bg-green-100 text-green-700'}`}>
                            {instance.is_used ? 'Used' : 'Active'}
                          </span>
                        </div>
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1 line-clamp-1">{instance.ticket?.event?.title || 'Unknown Event'}</h3>
                        <div className="text-sm text-gray-500 font-medium mb-1">Type: {instance.ticket?.name}</div>
                        <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-4">Serial: {instance.qr_code.substring(0, 16)}...</div>
                        
                        <button 
                          onClick={async () => {
                            try {
                              const res = await axiosInstance.get(`/tickets/${instance.id}/download`, {
                                responseType: 'blob'
                              });
                              const url = window.URL.createObjectURL(new Blob([res.data]));
                              const link = document.createElement('a');
                              link.href = url;
                              link.setAttribute('download', `ticket-${instance.qr_code}.pdf`);
                              document.body.appendChild(link);
                              link.click();
                            } catch (err) {
                              alert('Failed to download ticket');
                            }
                          }}
                          className="w-full py-3 bg-gray-100 dark:bg-gray-800 rounded-2xl text-xs font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-all flex items-center justify-center group-hover:bg-primary group-hover:text-white cursor-pointer"
                        >
                          <Download className="mr-2 h-4 w-4" /> Download PDF
                        </button>

                      </div>
                    ))
                 ))}
              </div>
            )}
          </div>
        )}

        {(user?.role === 'organizer' || user?.role === 'admin') && (
           <div className="animate-in fade-in transition-all space-y-12">
              {/* Stats Section */}
              <div className="grid gap-8 md:grid-cols-4">
                {[
                  { label: 'Total Events', value: organizerEvents.length, icon: Calendar },
                  { label: 'Tickets Sold', value: analytics?.total_sales || 0, icon: Ticket },
                  { label: 'Total Revenue', value: `$${analytics?.total_revenue || 0}`, icon: BarChart3 },
                  { label: 'Active Events', value: organizerEvents.filter(e => e.status === 'active').length, icon: BadgeCheck }
                ].map((stat, i) => (
                  <div key={i} className="glass p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 bg-primary/10 rounded-xl text-primary">
                        <stat.icon className="h-6 w-6" />
                      </div>
                    </div>
                    <div className="text-3xl font-black text-gray-900 dark:text-white mb-1">{stat.value}</div>
                    <div className="text-sm font-bold text-gray-500 uppercase tracking-wider">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Charts */}
              <div className="grid gap-8 md:grid-cols-2">
                 <div className="glass p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800">
                    <h3 className="font-bold mb-6 text-gray-800 dark:text-gray-200">Revenue Performance</h3>
                    <div className="h-64">
                      <Line 
                        options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }}
                        data={{
                          labels: analytics?.revenue_chart?.labels || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                          datasets: [{
                            label: 'Revenue',
                            data: analytics?.revenue_chart?.data || [0, 0, 0, 0, 0, 0],
                            borderColor: '#4F46E5',
                            backgroundColor: 'rgba(79, 70, 229, 0.1)',
                            fill: true,
                            tension: 0.4
                          }]
                        }} 
                      />
                    </div>
                 </div>
                 {/* Event List Table */}
                 <div className="glass p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="font-bold text-gray-800 dark:text-gray-200">Your Events</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b border-gray-100 dark:border-gray-800">
                            <th className="pb-4 text-xs font-black uppercase text-gray-400">Event</th>
                            <th className="pb-4 text-xs font-black uppercase text-gray-400">Status</th>
                            <th className="pb-4 text-right text-xs font-black uppercase text-gray-400">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                          {organizerEvents.map(e => (
                            <tr key={e.id} className="group">
                              <td className="py-4 font-bold text-gray-900 dark:text-white">{e.title}</td>
                              <td className="py-4">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${e.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                  {e.status}
                                </span>
                              </td>
                              <td className="py-4 text-right space-x-2">
                                <button 
                                  onClick={() => navigate(`/events/edit/${e.id}`)}
                                  className="p-1 text-gray-400 hover:text-primary transition-colors cursor-pointer"
                                >
                                  <BarChart3 className="h-4 w-4" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteEvent(e.id)}
                                  className="p-1 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {organizerEvents.length === 0 && (
                        <div className="py-8 text-center text-gray-400 text-sm">No events created yet.</div>
                      )}
                    </div>
                 </div>
              </div>
           </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
