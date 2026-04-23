import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { axiosInstance } from '../lib/axios';
import { Calendar, MapPin, Loader2, ArrowLeft, Sparkles, Globe, Mail } from 'lucide-react';

const OrganizerProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axiosInstance.get(`/organizers/${id}`);
                setData(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfile();
    }, [id]);

    if (isLoading) {
        return (
            <div className="min-h-screen pt-24 flex items-center justify-center">
                <Loader2 className="animate-spin h-10 w-10 text-primary" />
            </div>
        );
    }

    if (!data) {
        return (
            <div className="min-h-screen pt-24 flex flex-col items-center justify-center">
                <p className="text-xl text-red-500 mb-4">Organizer not found</p>
                <button onClick={() => navigate('/organizers')} className="text-primary hover:underline cursor-pointer">Back to Directory</button>
            </div>
        );
    }

    const { user, events } = data;

    return (
        <div className="pt-24 min-h-screen pb-12 bg-white dark:bg-slate-900">
            {/* Header / Banner area */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
                <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-primary transition-colors mb-8 cursor-pointer font-medium">
                    <ArrowLeft className="h-5 w-5 mr-2" /> Back
                </button>

                <div className="relative glass p-8 md:p-12 rounded-[3rem] overflow-hidden border border-gray-100 dark:border-gray-800 shadow-2xl">
                    <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                        <Sparkles className="h-64 w-64 text-primary" />
                    </div>
                    
                    <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-left">
                        <div className="h-32 w-32 rounded-[2rem] bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white text-5xl font-black mb-6 md:mb-0 md:mr-10 shadow-xl">
                            {user.name[0]}
                        </div>
                        
                        <div className="flex-1">
                            <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter">{user.name}</h1>
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 text-gray-500 dark:text-gray-400 font-bold text-sm uppercase tracking-widest mb-8">
                                <span className="flex items-center"><Calendar className="h-4 w-4 mr-2 text-primary" /> Joined {new Date(user.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span>
                                <span className="flex items-center"><Globe className="h-4 w-4 mr-2 text-primary" /> Verified Organizer</span>
                                <span className="flex items-center"><Mail className="h-4 w-4 mr-2 text-primary" /> {user.email}</span>
                            </div>
                            
                            {user.bio ? (
                                <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl leading-relaxed">
                                    {user.bio}
                                </p>
                            ) : (
                                <p className="text-xl text-gray-400 dark:text-gray-500 italic max-w-3xl leading-relaxed">
                                    This organizer hasn't added a bio yet.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Events Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="flex items-end justify-between mb-12">
                    <div>
                        <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Events by {user.name}</h2>
                        <div className="h-1.5 w-16 bg-primary rounded-full"></div>
                    </div>
                    <div className="text-gray-500 font-black uppercase tracking-widest text-xs">
                        {events.length} Upcoming Events
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {events.map((event) => (
                        <div key={event.id} className="group glass rounded-[2rem] overflow-hidden hover:shadow-2xl transition-all duration-500 border border-gray-100 dark:border-gray-800">
                            <div className="h-56 bg-gray-200 dark:bg-gray-700 relative overflow-hidden">
                                {event.image ? (
                                    <img src={`http://localhost:8000/storage/${event.image}`} alt={event.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                ) : (
                                    <div className="flex items-center justify-center w-full h-full text-gray-400 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900">
                                        <Sparkles className="h-12 w-12 opacity-20" />
                                    </div>
                                )}
                                <div className="absolute top-4 right-4 blur-glass text-[10px] font-black px-4 py-2 rounded-full shadow-lg text-primary uppercase tracking-widest">
                                    {event.category?.name || 'General'}
                                </div>
                            </div>
                            <div className="p-8">
                                <h3 className="text-xl font-black mb-4 text-gray-900 dark:text-white group-hover:text-primary transition-colors line-clamp-1">{event.title}</h3>
                                
                                <div className="space-y-3 mb-8">
                                    <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm font-bold">
                                        <Calendar className="h-4 w-4 mr-3 text-primary/50" />
                                        {new Date(event.date).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm font-bold">
                                        <MapPin className="h-4 w-4 mr-3 text-primary/50" />
                                        {event.location}
                                    </div>
                                </div>

                                <Link 
                                    to={`/events/${event.id}`}
                                    className="flex items-center justify-between w-full p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white font-bold hover:bg-primary hover:text-white transition-all group/btn"
                                >
                                    <span>View Details</span>
                                    <ArrowLeft className="h-5 w-5 group-hover/btn:translate-x-1 transition-transform rotate-180" />
                                </Link>
                            </div>
                        </div>
                    ))}
                    
                    {events.length === 0 && (
                        <div className="col-span-full text-center py-24 glass rounded-[3rem]">
                            <p className="text-gray-500 font-bold text-lg">No upcoming events from this organizer yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OrganizerProfile;
