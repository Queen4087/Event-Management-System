import React from 'react';

const Footer = () => {
  return (
    <footer className="glass mt-12 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-500 dark:text-gray-400">
        <p>&copy; {new Date().getFullYear()} Eventify. All rights reserved.</p>
        <p className="mt-2 text-sm">Elevating the event experience.</p>
      </div>
    </footer>
  );
};

export default Footer;
