
"use client";
import Link from "next/link";
import { motion } from "framer-motion";

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 overflow-hidden">
      {/* Floating 3D shapes */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <motion.div 
          className="w-40 h-40 bg-cyan-500/20 rounded-full absolute -top-20 -left-20 blur-3xl"
          animate={{ y: [0, 20, 0], x: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 6 }}
        />
        <motion.div 
          className="w-60 h-60 bg-indigo-500/20 rounded-full absolute -bottom-24 right-10 blur-3xl"
          animate={{ y: [0, -20, 0], x: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 8 }}
        />
      </div>

      {/* Hero Section */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 py-32">
        <motion.h1 
          className="text-5xl sm:text-7xl font-extrabold text-white mb-6"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          Welcome to <span className="text-cyan-400">Business Advisor AI</span>
        </motion.h1>
        <motion.p 
          className="text-lg sm:text-2xl text-gray-200 max-w-2xl mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 1 }}
        >
          Get personalized business advice, market insights, and step-by-step guidance to grow your business effectively.
        </motion.p>
        <motion.button
          className="bg-cyan-500 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-cyan-400/50 hover:scale-105 transition-all duration-300"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <Link href="/chat">
            Start Chat
          </Link>
        </motion.button>
      </div>

      {/* Features Section */}
      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-6 py-20">
        {[
          { title: "Market Analysis", desc: "AI-powered market insights for smarter decisions", color: "from-cyan-400 to-blue-500" },
          { title: "Profit Estimation", desc: "Estimate ROI and track profits with precision", color: "from-indigo-500 to-purple-500" },
          { title: "Business Planning", desc: "Step-by-step guidance for startups and growth", color: "from-pink-500 to-red-500" },
          { title: "Personalized Advice", desc: "Tailored strategies based on your business profile", color: "from-green-400 to-teal-500" },
        ].map((feature, i) => (
          <Link key={i} href="/chat">
            <motion.div
              className={`p-6 rounded-3xl bg-gradient-to-br ${feature.color} text-white shadow-2xl transform hover:scale-105 transition-transform duration-300 cursor-pointer`}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 * i }}
            >
              <h2 className="text-2xl font-bold mb-3">{feature.title}</h2>
              <p>{feature.desc}</p>
            </motion.div>
          </Link>
        ))}
      </div>
    </div>
  );
}
