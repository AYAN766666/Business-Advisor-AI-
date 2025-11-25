
"use client";
import React from "react";
import { motion } from "framer-motion";

const Header = () => {
  return (
    <header className="relative z-50 h-28 bg-gradient-to-r from-indigo-900 via-purple-900 to-pink-900 overflow-hidden shadow-2xl">
      
      {/* Floating 3D Glowing Spheres */}
      <div className="absolute w-full h-full top-0 left-0 pointer-events-none">
        <motion.div
          className="w-28 h-28 bg-cyan-400/50 rounded-full absolute -top-12 -left-10 blur-3xl"
          animate={{ x: [0, 15, -5, 0], y: [0, 20, -10, 0] }}
          transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
        />
        <motion.div
          className="w-36 h-36 bg-pink-400/40 rounded-full absolute -top-16 right-10 blur-3xl"
          animate={{ x: [0, -20, 10, 0], y: [0, -15, 5, 0] }}
          transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
        />
        <motion.div
          className="w-20 h-20 bg-yellow-400/40 rounded-full absolute bottom-4 left-1/2 blur-2xl"
          animate={{ x: [0, 10, -10, 0], y: [0, -10, 10, 0] }}
          transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
        />
      </div>

      {/* Logo / App Name */}
      <div className="relative z-10 flex items-center justify-center h-full">
        <motion.h1
          className="text-4xl sm:text-6xl font-extrabold text-white"
          initial={{ opacity: 0, y: -30, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          style={{ textShadow: "0 0 25px #06b6d4, 0 0 50px #ff49db, 0 0 70px #facc15" }}
        >
          Business Advisor AI
        </motion.h1>
      </div>
    </header>
  );
};

export default Header;
