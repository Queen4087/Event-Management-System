import React, { useEffect, useState } from 'react';
import { useEventStore } from '../store/useEventStore';
import { Search, MapPin, Calendar, ArrowRight, Sparkles, Loader2, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { axiosInstance } from '../lib/axios';
import { useTranslation } from 'react-i18next';

const Home = () => {
  const { events, isLoading, fetchEvents } = useEventStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [organizers, setOrganizers] = useState([]);
  const [loadingOrganizers, setLoadingOrganizers] = useState(true);
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
    const fetchOrganizers = async () => {
        try {
            const res = await axiosInstance.get('/organizers');
            setOrganizers(res.data.slice(0, 4)); // Show top 4
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingOrganizers(false);
        }
    };
    fetchOrganizers();
  }, [fetchEvents]);

  const filteredEvents = events.filter(event => 
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.category?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/10 via-parent to-purple-900/10 dark:from-indigo-950/40 dark:to-purple-950/40 z-0"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-bold tracking-wide uppercase">Premium Event Platform</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-6 text-gray-900 dark:text-white leading-tight">
            {t('home.hero_title')} <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600 italic">
              {t('home.hero_accent')}
            </span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
            {t('home.hero_sub')}
          </p>

          <div className="max-w-2xl mx-auto relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-center bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden p-2">
              <Search className="h-6 w-6 text-gray-400 ml-4" />
              <input
                type="text"
                placeholder={t('home.search_placeholder')}
                className="w-full px-4 py-4 dark:text-white bg-transparent outline-none text-lg"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="py-24 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-4">{t('home.featured')}</h2>
              <div className="h-1.5 w-20 bg-primary rounded-full"></div>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="animate-spin h-10 w-10 text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
              {filteredEvents.map((event) => (
                <div key={event.id} className="group glass rounded-[2rem] overflow-hidden hover:shadow-2xl transition-all duration-500 border border-gray-100 dark:border-gray-800">
                  <div className="h-64 bg-gray-200 dark:bg-gray-700 relative overflow-hidden">
                    {event.image ? (
                      <img src={`http://localhost:8000/storage/${event.image}`} alt={event.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    ) : (
                      <div className="flex items-center justify-center w-full h-full text-gray-400 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900">
                        <Sparkles className="h-12 w-12 opacity-20" />
                      </div>
                    )}
                    <div className="absolute top-6 right-6 blur-glass text-xs font-bold px-4 py-2 rounded-full shadow-lg text-primary uppercase tracking-widest">
                      {event.category?.name || 'General'}
                    </div>
                  </div>
                  <div className="p-8">
                    <h3 className="text-2xl font-black mb-4 text-gray-900 dark:text-white group-hover:text-primary transition-colors line-clamp-1">{event.title}</h3>
                    
                    <div className="space-y-3 mb-8">
                      <div className="flex items-center text-gray-500 dark:text-gray-400 font-medium">
                        <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 mr-3">
                          <Calendar className="h-4 w-4" />
                        </div>
                        {new Date(event.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                      </div>
                      <div className="flex items-center text-gray-500 dark:text-gray-400 font-medium">
                        <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 mr-3">
                          <MapPin className="h-4 w-4" />
                        </div>
                        {event.location}
                      </div>
                    </div>

                    <Link 
                      to={`/events/${event.id}`}
                      className="flex items-center justify-between w-full p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white font-bold hover:bg-primary hover:text-white transition-all group/btn"
                    >
                      <span>{t('home.details')}</span>
                      <ArrowRight className="h-5 w-5 group-hover/btn:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              ))}
              
              {filteredEvents.length === 0 && !isLoading && (
                <div className="col-span-full text-center py-20 glass rounded-3xl">
                  <Search className="h-12 w-12 mx-auto text-gray-400 mb-4 opacity-20" />
                  <p className="text-gray-500 font-medium">No results found for your search.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Featured Organizers */}
      <section className="py-24 bg-gray-50 dark:bg-slate-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-end mb-12">
                <div>
                <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-4">Top Organizers</h2>
                <div className="h-1.5 w-20 bg-primary rounded-full"></div>
                </div>
                <Link to="/organizers" className="text-primary font-bold hover:underline flex items-center">
                    View All <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
            </div>

            {loadingOrganizers ? (
                <div className="flex justify-center h-40 items-center">
                    <Loader2 className="animate-spin h-8 w-8 text-primary" />
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {organizers.map(org => (
                        <div 
                            key={org.id} 
                            onClick={() => navigate(`/organizers/${org.id}`)}
                            className="glass p-6 rounded-3xl border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-all cursor-pointer group text-center"
                        >
                            <div className="h-20 w-20 rounded-2xl bg-primary/10 mx-auto flex items-center justify-center text-primary text-3xl font-black mb-4 group-hover:bg-primary group-hover:text-white transition-all">
                                {org.name?.[0] || 'O'}
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white mb-1 group-hover:text-primary transition-colors">{org.name}</h3>
                            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">{org.events_count || 0} Active Events</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </section>
    </div>

  );
};

export default Home;
