
"use client";
import React from "react";
import { motion } from "framer-motion";

const Footer = () => {
  return (
    <footer className="relative z-50 bg-gradient-to-r from-indigo-900 via-purple-900 to-pink-900 overflow-hidden h-28 flex flex-col items-center justify-center text-center text-white font-orbitron">
      
      {/* Floating Mini 3D Glowing Orbs */}
      <div className="absolute w-full h-full top-0 left-0 pointer-events-none">
        <motion.div
          className="w-16 h-16 bg-cyan-400/50 rounded-full absolute -top-6 -left-6 blur-2xl"
          animate={{ x: [0, 15, -5, 0], y: [0, 10, -5, 0] }}
          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
        />
        <motion.div
          className="w-20 h-20 bg-pink-400/40 rounded-full absolute -bottom-6 right-8 blur-2xl"
          animate={{ x: [0, -10, 10, 0], y: [0, -10, 5, 0] }}
          transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
        />
        <motion.div
          className="w-12 h-12 bg-yellow-400/40 rounded-full absolute bottom-2 left-1/2 blur-xl"
          animate={{ x: [0, 5, -5, 0], y: [0, -5, 5, 0] }}
          transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
        />
      </div>

      {/* Footer Content */}
      <motion.div
        className="relative z-10"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <h2
          className="text-2xl sm:text-3xl font-bold mb-1"
          style={{ textShadow: "0 0 15px #06b6d4, 0 0 30px #ff49db, 0 0 45px #facc15" }}
        >
          Business Advisor AI
        </h2>
        <p className="text-gray-300 text-sm">
          AI-powered business consulting
        </p>
        <p className="mt-2 text-gray-400 text-xs">
          &copy; {new Date().getFullYear()} All Rights Reserved.
        </p>
      </motion.div>
    </footer>
  );
};

export default Footer;
