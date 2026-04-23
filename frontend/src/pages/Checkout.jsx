import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { axiosInstance } from '../lib/axios';
import { CreditCard, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';

const Checkout = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedTicketId } = location.state || {};
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!selectedTicketId) {
       navigate(`/events/${eventId}`);
       return;
    }
    const fetchEvent = async () => {
      try {
        const res = await axiosInstance.get(`/events/${eventId}`);
        setEvent(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [eventId, selectedTicketId]);

  const handlePayment = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      await axiosInstance.post('/orders', {
         items: [
           { ticket_id: selectedTicketId, quantity: parseInt(quantity) }
         ],
         payment_method: 'mock_card'
      });
      setSuccess(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Payment processing failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedTicket = event?.tickets?.find(t => t.id === selectedTicketId);

  if (loading) return <div className="min-h-screen pt-24 flex items-center justify-center"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>;
  if (!event) return <div className="min-h-screen pt-24 text-center">Event not found</div>;

  return (
    <div className="pt-24 min-h-screen pb-12 flex justify-center items-center">
      <div className="max-w-xl w-full px-4 sm:px-6">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-primary transition-colors mb-6 cursor-pointer">
          <ArrowLeft className="h-5 w-5 mr-2" /> Back to Event
        </button>

        {success ? (
          <div className="glass p-10 rounded-3xl text-center shadow-2xl animate-in zoom-in duration-500 border border-gray-200 dark:border-gray-800">
            <CheckCircle2 className="h-20 w-20 text-green-500 mx-auto mb-6" />
            <h2 className="text-3xl font-bold mb-4">Payment Successful!</h2>
            <p className="text-gray-500 mb-2">You have successfully purchased {quantity} x <strong>{selectedTicket?.name}</strong> for {event.title}.</p>
            <p className="text-indigo-600 dark:text-indigo-400 font-medium mb-8">Your PDF ticket has been sent to your email!</p>
            <button onClick={() => navigate('/dashboard')} className="px-8 py-3 rounded-full bg-primary text-white hover:bg-primary-focus transition-colors cursor-pointer">
              Go to Dashboard
            </button>
          </div>
        ) : (
          <div className="glass p-8 md:p-12 rounded-3xl shadow-2xl relative overflow-hidden border border-gray-200 dark:border-gray-800">
            <h2 className="text-3xl font-extrabold mb-2 text-gray-900 dark:text-white">Checkout</h2>
            <p className="text-gray-500 mb-8">Secure mock payment for {event.title}</p>
            
            <form onSubmit={handlePayment} className="space-y-6 relative z-10">
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Quantity</label>
                <select 
                  value={quantity} onChange={(e) => setQuantity(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 py-3 px-4 outline-none focus:border-primary focus:ring-primary dark:bg-gray-700 dark:text-white"
                >
                  {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              
              <div className="pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
                <label className="block text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">Card Details (Mock)</label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <CreditCard className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="0000 0000 0000 0000"
                    className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border border-gray-300 dark:border-gray-600 rounded-lg py-3 dark:bg-gray-700 outline-none dark:text-white"
                  />
                </div>
                <div className="flex gap-4 mt-4">
                  <input type="text" placeholder="MM/YY" required className="w-1/2 rounded-lg py-3 px-4 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 outline-none dark:text-white" />
                  <input type="text" placeholder="CVC" required className="w-1/2 rounded-lg py-3 px-4 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 outline-none dark:text-white" />
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full flex items-center justify-center py-4 rounded-xl text-white font-medium bg-gradient-to-r from-primary to-indigo-600 hover:from-primary-focus hover:to-indigo-700 shadow-xl disabled:opacity-75 transition-all mt-8 cursor-pointer"
              >
                {isProcessing ? <Loader2 className="animate-spin h-6 w-6" /> : `Pay Now`}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;
