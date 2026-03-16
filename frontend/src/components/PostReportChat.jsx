import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import axios from 'axios';

export default function PostReportChat({ reportId }) {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: "Hello! I'm AgroNexus. I've analyzed your specific report data. What questions do you have about your selected crop or cultivation plan?" }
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
            const payload = { report_id: reportId, query: query };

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
            setMessages(prev => [...prev, { role: 'assistant', content: "I encountered an error accessing your report context. Please try again later." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[600px] bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative">
            <div className="bg-slate-900 text-white p-6 flex items-center gap-3">
                <div className="bg-emerald-500/20 p-2 rounded-xl text-emerald-400">
                    <Sparkles size={20} />
                </div>
                <div>
                    <h3 className="font-bold text-lg">Contextual Assistant</h3>
                    <p className="text-slate-400 text-xs font-medium">Chatting with your verified report data</p>
                </div>
            </div>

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
                                <Loader2 className="animate-spin" size={16} /> Retrieving context...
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
                        placeholder="Ask about fertilizer ratios, market risks..."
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
