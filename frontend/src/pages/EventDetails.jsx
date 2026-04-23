import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { axiosInstance } from '../lib/axios';
import { Calendar, MapPin, Loader2, ArrowLeft, Ticket } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await axiosInstance.get(`/events/${id}`);
        setEvent(res.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader2 className="animate-spin h-10 w-10 text-primary" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen pt-24 flex flex-col items-center justify-center">
        <p className="text-xl text-red-500 mb-4">{error || "Event not found"}</p>
        <button onClick={() => navigate(-1)} className="text-primary hover:underline cursor-pointer">Go Back</button>
      </div>
    );
  }

  // Demo coordinate (Dire Dawa or Addis Ababa) ideally parsed from event.location or geocoded
  const position = [9.58, 41.86];

  return (
    <div className="pt-24 min-h-screen pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-primary transition-colors mb-6 cursor-pointer">
          <ArrowLeft className="h-5 w-5 mr-2" /> Back
        </button>

        <div className="glass rounded-3xl overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500 border border-gray-200 dark:border-gray-800">
          <div className="h-64 sm:h-96 w-full bg-gray-200 dark:bg-gray-800 relative">
            {event.image ? (
              <img src={`http://localhost:8000/storage/${event.image}`} alt={event.title} className="w-full h-full object-cover" />
            ) : (
              <div className="flex items-center justify-center w-full h-full text-gray-400">No Image Available</div>
            )}
            <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 text-sm font-semibold px-4 py-2 rounded-full shadow-lg text-primary">
              {event.category?.name || 'General Event'}
            </div>
          </div>
          
          <div className="p-8 md:p-12 relative">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-6">
              {event.title}
            </h1>
            
            <div className="flex flex-wrap gap-6 mb-8 text-lg">
              <div className="flex items-center text-gray-600 dark:text-gray-300">
                <Calendar className="h-6 w-6 mr-3 text-primary" />
                {new Date(event.date).toLocaleString()}
              </div>
              <div className="flex items-center text-gray-600 dark:text-gray-300">
                <MapPin className="h-6 w-6 mr-3 text-primary" />
                {event.location}
              </div>
              <Link to={`/organizers/${event.organizer_id}`} className="flex items-center text-primary font-bold hover:underline">
                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center mr-3 text-[10px]">
                   {event.organizer?.name[0]}
                </div>
                Organized by {event.organizer?.name}
              </Link>
            </div>

            <div className="prose dark:prose-invert max-w-none mb-12">
              <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed whitespace-pre-wrap">{event.description}</p>
            </div>

            <div className="mb-12 h-[400px] rounded-2xl overflow-hidden shadow-xl ring-1 ring-gray-900/5">
              <MapContainer center={position} zoom={13} scrollWheelZoom={false} className="h-full w-full relative z-0">
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={position}>
                  <Popup>
                    <strong>{event.title}</strong><br />{event.location}
                  </Popup>
                </Marker>
              </MapContainer>
            </div>

            <div className="mb-12">
              <h3 className="text-2xl font-bold mb-6">Select Ticket Type</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {event.tickets?.map(ticket => (
                  <div 
                    key={ticket.id}
                    onClick={() => setSelectedTicketId(ticket.id)}
                    className={`p-6 rounded-2xl border-2 transition-all cursor-pointer ${
                      selectedTicketId === ticket.id 
                        ? 'border-primary bg-primary/5 shadow-lg' 
                        : 'border-gray-100 dark:border-gray-800 hover:border-primary/50'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-lg">{ticket.name}</h4>
                        <p className="text-gray-500 text-sm">Remaining: {ticket.quantity - ticket.sold_count}</p>
                      </div>
                      <div className="text-2xl font-black text-primary">${ticket.price}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center border-t border-gray-200 dark:border-gray-800 pt-8 mt-8">
              <button 
                onClick={() => {
                   if(isAuthenticated) {
                     navigate(`/checkout/${event.id}`, { state: { selectedTicketId } });
                   } else {
                     navigate('/login');
                   }
                }}
                disabled={!selectedTicketId}
                className="flex items-center justify-center px-10 py-5 rounded-full bg-primary text-white text-xl font-medium hover:bg-primary-focus transition-all shadow-xl hover:shadow-primary/50 cursor-pointer hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                <Ticket className="mr-3 h-6 w-6" />
                {selectedTicketId ? 'Get Tickets' : 'Select a Ticket'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
