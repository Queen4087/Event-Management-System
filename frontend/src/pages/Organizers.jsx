import React, { useEffect, useState } from 'react';
import { axiosInstance } from '../lib/axios';
import { Users, Search, ArrowRight, Loader2, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Organizers = () => {
    const [organizers, setOrganizers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchOrganizers = async () => {
            try {
                const res = await axiosInstance.get('/organizers');
                setOrganizers(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchOrganizers();
    }, []);

    const filteredOrganizers = organizers.filter(org => 
        org.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="pt-24 min-h-screen pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-2">Event Organizers</h1>
                        <p className="text-gray-500 font-medium">Discover top creators and their amazing events.</p>
                    </div>
                    <div className="relative group max-w-md w-full">
                        <div className="absolute -inset-1 bg-gradient-to-r from-primary to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
                        <div className="relative flex items-center bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden p-1">
                            <Search className="h-5 w-5 text-gray-400 ml-4" />
                            <input
                                type="text"
                                placeholder="Search organizers..."
                                className="w-full px-4 py-3 dark:text-white bg-transparent outline-none text-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="animate-spin h-10 w-10 text-primary" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredOrganizers.map((org) => (
                            <div 
                                key={org.id} 
                                onClick={() => navigate(`/organizers/${org.id}`)}
                                className="group glass p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 hover:shadow-2xl transition-all duration-500 cursor-pointer"
                            >
                                <div className="flex items-center mb-6">
                                    <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-2xl font-black mr-6 group-hover:bg-primary group-hover:text-white transition-colors">
                                        {org.name[0]}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-gray-900 dark:text-white group-hover:text-primary transition-colors">{org.name}</h3>
                                        <div className="flex items-center text-gray-500 text-sm font-medium mt-1">
                                            <Calendar className="h-3 w-3 mr-1" />
                                            Joined {new Date(org.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                                        </div>
                                    </div>
                                </div>
                                
                                {org.bio && (
                                    <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 mb-6 leading-relaxed">
                                        {org.bio}
                                    </p>
                                )}

                                <div className="flex items-center justify-between pt-6 border-t border-gray-50 dark:border-gray-800/50">
                                    <div className="flex flex-col">
                                        <span className="text-2xl font-black text-gray-900 dark:text-white">{org.events_count || 0}</span>
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Events</span>
                                    </div>
                                    <div className="h-10 w-10 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                                        <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-primary" />
                                    </div>
                                </div>
                            </div>
                        ))}

                        {filteredOrganizers.length === 0 && (
                            <div className="col-span-full text-center py-20 glass rounded-3xl">
                                <Users className="h-12 w-12 mx-auto text-gray-400 mb-4 opacity-20" />
                                <p className="text-gray-500 font-medium">No organizers found matching your search.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Organizers;
