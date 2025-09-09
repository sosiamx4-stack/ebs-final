'use client';

import { motion } from 'framer-motion';
import { Wifi, WifiOff, Database } from 'lucide-react';

const BackendStatus = ({ isConnected, className = '' }) => {
  if (process.env.NODE_ENV !== 'development') {
    return null; // Only show in development
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`fixed bottom-4 right-4 z-50 ${className}`}
    >
      <div className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium shadow-lg backdrop-blur-sm ${
        isConnected 
          ? 'bg-green-500/90 text-white border border-green-400/50' 
          : 'bg-yellow-500/90 text-white border border-yellow-400/50'
      }`}>
        {isConnected ? (
          <>
            <Database className="h-4 w-4" />
            <span>Backend Connected</span>
          </>
        ) : (
          <>
            <WifiOff className="h-4 w-4" />
            <span>Demo Data</span>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default BackendStatus;
