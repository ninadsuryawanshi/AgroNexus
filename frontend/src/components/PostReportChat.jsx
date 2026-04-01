import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import axios from 'axios';

const translations = {
    English: {
        welcome: "Welcome back, {username}! I am AgroNexus, your elite rice farming assistant. I have your complete soil profile and crop details. How can I help you today?",
        placeholder: "Ask about fertilizer ratios, market risks...",
        retrieving: "Retrieving context...",
        error: "I encountered an error accessing your report context. Please try again later."
    },
    Marathi: {
        welcome: "नमस्कार {username}! मी ऍग्रोनेक्सस आहे, तुमचा शेती सहाय्यक. मला तुमच्या मातीची आणि पिकाची पूर्ण माहिती मिळाली आहे. मी तुम्हाला कशी मदत करू शकतो?",
        placeholder: "खत, रोग, किंवा बाजारभाव याबद्दल विचारा...",
        retrieving: "माहिती मिळवत आहे...",
        error: "तुमचा अहवाल उघडताना अडचण आली. कृपया नंतर पुन्हा प्रयत्न करा."
    },
    Hindi: {
        welcome: "नमस्ते {username}! मैं एग्रोनेक्सस हूँ, आपका कृषि सहायक। मुझे आपकी मिट्टी और फसल की पूरी जानकारी मिल गई है। मैं आपकी कैसे मदद कर सकता हूँ?",
        placeholder: "खाद, बीमारी, या बाजार के बारे में पूछें...",
        retrieving: "जानकारी प्राप्त हो रही है...",
        error: "आपकी रिपोर्ट खोलने में समस्या आई। कृपया बाद में पुनः प्रयास करें।"
    }
};

export default function PostReportChat({ reportId }) {
    const username = localStorage.getItem('username') || 'Farmer';
    const language = localStorage.getItem('language') || 'English';
    const t = translations[language];

    const [messages, setMessages] = useState([
        { role: 'assistant', content: t.welcome.replace('{username}', username) }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (text) => {
        const query = typeof text === 'string' ? text : input;
        if (!query.trim() || loading) return;

        const userMessage = { role: 'user', content: query };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const payload = { report_id: reportId, query: query, language: language };

            const response = await axios.post('http://localhost:8000/api/chat', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const data = response.data.data;

            const assistantMessage = {
                role: 'assistant',
                content: data.response,
                suggestions: data.suggested_questions || []
            };

            setMessages(prev => [...prev, assistantMessage]);

        } catch (err) {
            setMessages(prev => [...prev, { role: 'assistant', content: t.error }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative">
            <div className="flex-1 p-6 overflow-y-auto bg-slate-50 space-y-6 custom-scrollbar">
                <AnimatePresence initial={false}>
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            className={`flex items-start gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                        >
                            <div className={`p-2.5 rounded-full shrink-0 ${msg.role === 'user' ? 'bg-slate-800 text-white' : 'bg-emerald-100 text-emerald-600'}`}>
                                {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                            </div>

                            <div className={`max-w-[80%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className={`p-4 rounded-2xl text-[15px] leading-relaxed shadow-sm ${msg.role === 'user'
                                        ? 'bg-slate-800 text-white rounded-tr-sm'
                                        : 'bg-white border border-slate-100 text-slate-700 rounded-tl-sm'
                                    }`}>
                                    {msg.content}
                                </div>

                                {/* Suggestions Pills */}
                                {msg.suggestions && msg.suggestions.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-3 mb-2 max-w-full">
                                        {msg.suggestions.map((suggestion, sIdx) => (
                                            <button
                                                key={sIdx}
                                                onClick={() => handleSend(suggestion)}
                                                className="text-xs bg-emerald-50 border border-emerald-200 hover:border-emerald-400 text-emerald-700 px-3 py-1.5 rounded-full transition-colors whitespace-nowrap"
                                            >
                                                {suggestion}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                    {loading && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start gap-4">
                            <div className="p-2.5 rounded-full bg-emerald-100 text-emerald-600 shrink-0">
                                <Bot size={18} />
                            </div>
                            <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-sm text-emerald-500 font-medium flex items-center gap-2">
                                <Loader2 className="animate-spin" size={16} /> {t.retrieving}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white border-t border-slate-100">
                <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={loading}
                        placeholder={t.placeholder}
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-700"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || loading}
                        className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white p-3.5 rounded-2xl transition-colors shadow-lg shadow-emerald-500/20 disabled:shadow-none"
                    >
                        <Send size={20} />
                    </button>
                </form>
            </div>
        </div>
    );
}
