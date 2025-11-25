
"use client";

import { useState, useRef, useEffect } from 'react';
import { Send, Trash2, FileText, AlertTriangle } from 'lucide-react';
import { motion } from "framer-motion";

interface Message {
  text: string;
  sender: 'user' | 'agent';
}

const ChatPage = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null); // <-- NEW ERROR STATE

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // -------------------- ERROR POPUP AUTO-HIDE --------------------
  useEffect(() => {
    if (apiError) {
      const timer = setTimeout(() => setApiError(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [apiError]);

  // -------------------- Chat Send --------------------
  const handleSend = async () => {
    if (input.trim() === '') return;

    const userMessage: Message = { text: input, sender: 'user' };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: input })
      });

      if (!response.ok) {
        throw new Error("SERVER_ERROR");
      }

      const contentType = response.headers.get('content-type');

      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        const agentMessage: Message = { text: data.response, sender: 'agent' };
        setMessages((prev) => [...prev, agentMessage]);

      } else if (contentType && contentType.includes('text/html')) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'business_report.html');
        document.body.appendChild(link);
        link.click();
        link.parentNode?.removeChild(link);

        const agentMessage: Message = { text: '✅ Report generated and downloaded.', sender: 'agent' };
        setMessages((prev) => [...prev, agentMessage]);
      } else {
        throw new Error("UNKNOWN_FORMAT");
      }

    } catch (error) {
      console.error("API ERROR:", error);

      // SET ERROR MESSAGE (3D ANIMATION)
      setApiError("⚠ FastAPI Server Down Ya Response Error!");

      // ADD CHAT ERROR MESSAGE
      const errorMessage: Message = { text: '❌ Server se response nahi aya.', sender: 'agent' };
      setMessages((prev) => [...prev, errorMessage]);

    } finally {
      setIsTyping(false);
    }
  };

  // -------------------- Clear Chat --------------------
  const handleClearChat = () => {
    setMessages([]);
  };

  // -------------------- Generate Report --------------------
  const handleGenerateReport = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'Generate report' })
      });

      if (!response.ok) {
        throw new Error("SERVER_ERROR");
      }

      const contentType = response.headers.get('content-type');

      if (contentType && contentType.includes('text/html')) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'business_report.html');
        document.body.appendChild(link);
        link.click();
        link.parentNode?.removeChild(link);

        const agentMessage: Message = { text: '✅ Report generated and downloaded.', sender: 'agent' };
        setMessages((prev) => [...prev, agentMessage]);

      } else if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        const agentMessage: Message = { text: data.response, sender: 'agent' };
        setMessages((prev) => [...prev, agentMessage]);
      } else {
        throw new Error("UNKNOWN_FORMAT");
      }

    } catch (error) {
      console.error("REPORT ERROR:", error);
      setApiError("⚠ Report Generate Error – Server Response Nahi De Raha!");

      const errorMessage: Message = { text: '❌ Report generation failed.', sender: 'agent' };
      setMessages((prev) => [...prev, errorMessage]);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-gradient-to-br from-gray-900 to-gray-800 text-white font-sans">

      {/* -------------------- 3D API ERROR POPUP -------------------- */}
      {apiError && (
        <motion.div
          initial={{ opacity: 0, y: -30, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0 }}
          className="fixed top-6 left-1/2 transform -translate-x-1/2 
                     bg-red-600/80 backdrop-blur-xl px-6 py-3 rounded-2xl 
                     shadow-2xl flex items-center gap-3 border border-red-400/40"
          style={{ zIndex: 9999 }}
        >
          <AlertTriangle className="w-6 h-6 text-white" />
          <p className="font-semibold">{apiError}</p>
        </motion.div>
      )}

      {/* -------------------- Chat Messages -------------------- */}
      <div className="flex-1 p-6 overflow-y-auto space-y-6">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex items-start gap-4 max-w-xl ${
              msg.sender === 'user' ? 'ml-auto justify-end' : 'mr-auto'
            }`}
          >
            <div
              className={`rounded-2xl p-4 shadow-lg transition-transform transform hover:scale-105 ${
                msg.sender === 'user'
                  ? 'bg-blue-600 rounded-br-none'
                  : 'bg-gray-700 rounded-bl-none'
              }`}
              style={{
                perspective: '1000px',
                transformStyle: 'preserve-3d',
                boxShadow: '0 10px 20px rgba(0,0,0,0.19), 0 6px 6px rgba(0,0,0,0.23)',
              }}
            >
              <p className="text-sm">{msg.text}</p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-start gap-4 mr-auto">
            <div className="bg-gray-700 rounded-2xl p-4 shadow-lg rounded-bl-none">
              <p className="text-sm italic">Agent is typing...</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* -------------------- Input + Buttons -------------------- */}
      <div className="p-6 bg-gray-900/50 backdrop-blur-sm border-t border-gray-700">
        <div className="flex items-center gap-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Apna business question type karein..."
            className="flex-1 p-3 bg-gray-800 border border-gray-700 rounded-full 
                       focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
          />
          <button
            onClick={handleSend}
            className="p-3 bg-blue-600 rounded-full hover:bg-blue-700 transition-colors 
                       transform hover:scale-110 shadow-lg"
          >
            <Send className="w-6 h-6" />
          </button>
        </div>

        <div className="flex justify-end gap-4 mt-4">
          <button
            onClick={handleClearChat}
            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-400 
                       hover:text-white hover:bg-red-600 rounded-full transition-colors"
          >
            <Trash2 />
            Clear Chat
          </button>

          <button
            onClick={handleGenerateReport}
            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-400 
                       hover:text-white hover:bg-green-600 rounded-full transition-colors"
          >
            <FileText />
            Generate Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
