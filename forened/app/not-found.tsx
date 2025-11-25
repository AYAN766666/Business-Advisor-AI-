
"use client";
import { motion } from "framer-motion";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center text-center overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black">

      {/* 3D Floating Light Orbs */}
      <motion.div
        className="w-80 h-80 bg-cyan-500/20 rounded-full blur-[120px] absolute -top-20 -left-28"
        animate={{ x: [0, 40, -20, 0], y: [0, 30, -20, 0] }}
        transition={{ repeat: Infinity, duration: 9, ease: "easeInOut" }}
      />

      <motion.div
        className="w-96 h-96 bg-purple-600/20 rounded-full blur-[130px] absolute bottom-10 right-10"
        animate={{ x: [0, -35, 20, 0], y: [0, -45, 25, 0] }}
        transition={{ repeat: Infinity, duration: 11, ease: "easeInOut" }}
      />

      {/* Subtle 3D Text */}
      <motion.h1
        className="text-[120px] sm:text-[160px] font-extrabold text-white/10 select-none tracking-widest"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2 }}
      >
        404
      </motion.h1>

      {/* Soft Subtitle (NOT FOUND removed) */}
      <motion.p
        className="text-lg sm:text-2xl text-gray-300 mt-[-40px] max-w-lg px-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 1 }}
      >
        The page you’re looking for doesn’t exist or has been moved.
      </motion.p>

      {/* Go Home Button */}
      <motion.div
        className="mt-10"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
      >
        <Link
          href="/"
          className="px-10 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 
          text-white font-semibold shadow-lg hover:shadow-cyan-400/40 transition-all"
        >
          Go Back Home
        </Link>
      </motion.div>
    </div>
  );
}
