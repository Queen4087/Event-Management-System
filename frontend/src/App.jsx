import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import EventDetails from './pages/EventDetails';
import Checkout from './pages/Checkout';
import Scanner from './pages/Scanner';
import AdminPanel from './pages/AdminPanel';
import EventForm from './pages/EventForm';
import Profile from './pages/Profile';
import Organizers from './pages/Organizers';
import OrganizerProfile from './pages/OrganizerProfile';
import { useEffect } from 'react';
import { useAuthStore } from './store/useAuthStore';
import './App.css';

function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-gray-100">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/organizers" element={<Organizers />} />
            <Route path="/organizers/:id" element={<OrganizerProfile />} />
            <Route path="/events/:id" element={<EventDetails />} />
            <Route path="/checkout/:eventId" element={<Checkout />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/events/new" element={<EventForm />} />
            <Route path="/events/edit/:id" element={<EventForm />} />
            <Route path="/scanner" element={<Scanner />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="*" element={<div className="pt-24 text-center text-2xl">404 Not Found</div>} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
