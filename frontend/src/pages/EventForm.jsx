import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { axiosInstance } from '../lib/axios';
import { Loader2, Calendar, MapPin, Tag, Image as ImageIcon, ArrowLeft } from 'lucide-react';

const EventForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    category_id: '',
    image: null,
    tickets: [{ name: 'General Admission', price: '', quantity: '' }]
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axiosInstance.get('/categories');
        setCategories(res.data);
      } catch (err) {
        console.error(err);
      }
    };

    const fetchEvent = async () => {
      if (!id) return;
      try {
        setIsFetching(true);
        const res = await axiosInstance.get(`/events/${id}`);
        const event = res.data;
        setFormData({
          title: event.title,
          description: event.description,
          date: event.date.split('T')[0],
          location: event.location,
          category_id: event.category_id,
          image: null,
          tickets: event.tickets.length > 0 ? event.tickets.map(t => ({
            id: t.id,
            name: t.name,
            price: t.price,
            quantity: t.quantity
          })) : [{ name: 'General Admission', price: '', quantity: '' }]
        });
      } catch (err) {
        console.error(err);
      } finally {
        setIsFetching(false);
      }
    };

    fetchCategories();
    fetchEvent();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (key === 'tickets') {
        data.append('tickets', JSON.stringify(formData[key]));
        // Note: For real file uploads with nested data, we might need a different strategy, 
        // but here we'll send tickets as a JSON string and decode in backend, 
        // OR better yet, append each field manually.
        formData.tickets.forEach((t, index) => {
            if (t.id) data.append(`tickets[${index}][id]`, t.id);
            data.append(`tickets[${index}][name]`, t.name);
            data.append(`tickets[${index}][price]`, t.price);
            data.append(`tickets[${index}][quantity]`, t.quantity);
        });
      } else if (formData[key] !== null) {
        data.append(key, formData[key]);
      }
    });

    try {
      if (id) {
        // Axios handles FormData by setting correct boundary
        await axiosInstance.post(`/events/${id}?_method=PUT`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await axiosInstance.post('/events', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to save event');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) return <div className="min-h-screen pt-24 flex items-center justify-center"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>;

  return (
    <div className="pt-24 min-h-screen pb-12 bg-gray-50 dark:bg-slate-900">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-500 hover:text-primary transition-colors mb-6 font-medium"
        >
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
        </button>

        <div className="glass p-8 rounded-[2.5rem] shadow-2xl border border-white/20">
          <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-8">
            {id ? 'Edit Event' : 'Create New Event'}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-500 uppercase tracking-wider ml-1">Event Title</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    className="w-full bg-gray-100/50 dark:bg-gray-800/50 border-none rounded-2xl py-4 pl-4 pr-4 dark:text-white outline-none focus:ring-2 ring-primary/20 transition-all font-medium"
                    placeholder="Enter a catchy title"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-500 uppercase tracking-wider ml-1">Category</label>
                <div className="relative">
                  <Tag className="absolute left-4 top-4 h-5 w-5 text-gray-400 pointer-events-none" />
                  <select
                    required
                    className="w-full bg-gray-100/50 dark:bg-gray-800/50 border-none rounded-2xl py-4 pl-12 pr-4 dark:text-white outline-none focus:ring-2 ring-primary/20 transition-all font-medium appearance-none"
                    value={formData.category_id}
                    onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                  >
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 uppercase tracking-wider ml-1">Description</label>
              <textarea
                required
                rows={4}
                className="w-full bg-gray-100/50 dark:bg-gray-800/50 border-none rounded-2xl py-4 px-4 dark:text-white outline-none focus:ring-2 ring-primary/20 transition-all font-medium resize-none"
                placeholder="Tell us about your event..."
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              ></textarea>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-500 uppercase tracking-wider ml-1">Date & Time</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-4 h-5 w-5 text-gray-400 pointer-events-none" />
                  <input
                    type="date"
                    required
                    className="w-full bg-gray-100/50 dark:bg-gray-800/50 border-none rounded-2xl py-4 pl-12 pr-4 dark:text-white outline-none focus:ring-2 ring-primary/20 transition-all font-medium"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-500 uppercase tracking-wider ml-1">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-4 h-5 w-5 text-gray-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    className="w-full bg-gray-100/50 dark:bg-gray-800/50 border-none rounded-2xl py-4 pl-12 pr-4 dark:text-white outline-none focus:ring-2 ring-primary/20 transition-all font-medium"
                    placeholder="Physical or Virtual"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                  />
                </div>
              </div>
            </div>

            {/* Tickets Section */}
            <div className="space-y-6 pt-6 border-t border-gray-100 dark:border-gray-800">
              <div className="flex items-center justify-between">
                <label className="text-sm font-black text-gray-500 uppercase tracking-widest ml-1">Ticket Types</label>
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, tickets: [...formData.tickets, { name: '', price: '', quantity: '' }]})}
                  className="text-primary text-sm font-bold hover:underline"
                >
                  + Add Ticket Type
                </button>
              </div>

              {formData.tickets.map((ticket, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6 bg-gray-50/50 dark:bg-gray-800/20 rounded-3xl relative animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. VIP"
                      className="w-full bg-white dark:bg-gray-800 border-none rounded-xl py-3 px-4 dark:text-white outline-none focus:ring-2 ring-primary/20 transition-all font-medium text-sm"
                      value={ticket.name}
                      onChange={(e) => {
                        const newTickets = [...formData.tickets];
                        newTickets[index].name = e.target.value;
                        setFormData({...formData, tickets: newTickets});
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Price ($)</label>
                    <input
                      type="number"
                      required
                      placeholder="0.00"
                      className="w-full bg-white dark:bg-gray-800 border-none rounded-xl py-3 px-4 dark:text-white outline-none focus:ring-2 ring-primary/20 transition-all font-medium text-sm"
                      value={ticket.price}
                      onChange={(e) => {
                        const newTickets = [...formData.tickets];
                        newTickets[index].price = e.target.value;
                        setFormData({...formData, tickets: newTickets});
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Quantity</label>
                    <input
                      type="number"
                      required
                      placeholder="100"
                      className="w-full bg-white dark:bg-gray-800 border-none rounded-xl py-3 px-4 dark:text-white outline-none focus:ring-2 ring-primary/20 transition-all font-medium text-sm"
                      value={ticket.quantity}
                      onChange={(e) => {
                        const newTickets = [...formData.tickets];
                        newTickets[index].quantity = e.target.value;
                        setFormData({...formData, tickets: newTickets});
                      }}
                    />
                  </div>
                  {formData.tickets.length > 1 && (
                    <button 
                      type="button"
                      onClick={() => {
                        const newTickets = formData.tickets.filter((_, i) => i !== index);
                        setFormData({...formData, tickets: newTickets});
                      }}
                      className="absolute -top-2 -right-2 bg-red-100 text-red-500 p-1.5 rounded-full hover:bg-red-200 transition-colors shadow-sm"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 uppercase tracking-wider ml-1">Event Banner Image</label>
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-44 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-3xl cursor-pointer bg-gray-50/50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all shadow-inner">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <ImageIcon className="w-10 h-10 mb-3 text-gray-400" />
                    <p className="mb-2 text-sm text-gray-500 font-bold">
                      {formData.image ? formData.image.name : 'Click to upload event image'}
                    </p>
                    <p className="text-xs text-gray-400 font-medium">PNG, JPG or WEBP (Max. 2MB)</p>
                  </div>
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*"
                    onChange={(e) => setFormData({...formData, image: e.target.files[0]})}
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-5 bg-primary text-white rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:bg-primary-focus transition-all group active:scale-[0.98] disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="animate-spin h-6 w-6 mx-auto" />
              ) : (
                <span className="flex items-center justify-center">
                  {id ? 'Update Event' : 'Create Event'}
                </span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EventForm;
