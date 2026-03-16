import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Thermometer, Droplets, MapPin, TestTube, Sprout, ArrowRight, Loader2, LogOut } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

export default function InputPage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        ph: '', nitrogen: '', phosphorus: '', potassium: '',
        moisture: '', temperature: '', humidity: '', location: ''
    });

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/auth');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Parse numeric values before sending
        const payload = {
            ph: parseFloat(formData.ph),
            nitrogen: parseFloat(formData.nitrogen),
            phosphorus: parseFloat(formData.phosphorus),
            potassium: parseFloat(formData.potassium),
            moisture: parseFloat(formData.moisture),
            temperature: parseFloat(formData.temperature),
            humidity: parseFloat(formData.humidity),
            location: formData.location
        };

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`${API_BASE}/recommend_crops`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Navigate to the selection page, passing the results and the original env data via router state
            navigate('/select-crop', {
                state: {
                    recommendations: response.data.data.recommendations,
                    env_data: payload
                }
            });
        } catch (err) {
            alert("Error getting recommendations. Please check your connection or login again.");
            if (err.response?.status === 401) handleLogout();
        } finally {
            setLoading(false);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
    };

    return (
        <div className="min-h-screen bg-slate-50 relative pb-20">
            {/* Header */}
            <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-2">
                    <div className="bg-green-500 p-2 rounded-xl text-white">
                        <Sprout size={24} />
                    </div>
                    <span className="font-bold text-xl tracking-tight text-slate-800">AgroNexus</span>
                </div>
                <button onClick={handleLogout} className="text-slate-500 hover:text-red-500 transition-colors flex items-center gap-2 text-sm font-medium bg-slate-100 hover:bg-red-50 px-4 py-2 rounded-full">
                    <LogOut size={16} /> Sign Out
                </button>
            </nav>

            {/* Hero Header */}
            <div className="bg-gradient-to-b from-green-600 to-emerald-800 text-white py-16 px-4 text-center">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4"
                >
                    Environmental Analysis
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
                    className="text-emerald-100 max-w-2xl mx-auto text-lg"
                >
                    Input your raw field metrics to generate high-precision, AI-backed crop recommendations explicitly tailored to your land.
                </motion.p>
            </div>

            {/* Main Form */}
            <div className="max-w-4xl mx-auto px-4 -mt-8 relative z-10">
                <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-6 md:p-10 border border-slate-100">
                    <form onSubmit={handleSubmit}>
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="show"
                            className="grid grid-cols-1 md:grid-cols-2 gap-6"
                        >
                            {/* NPK Section */}
                            <div className="md:col-span-2 text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 border-b border-slate-100 pb-2">Soil Nutrition (NPK)</div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Nitrogen (N) Content</label>
                                <input type="number" required placeholder="e.g. 50" value={formData.nitrogen} onChange={e => setFormData({ ...formData, nitrogen: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                                <div className="absolute right-4 top-9 text-slate-400 font-medium">kg/ha</div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Phosphorus (P) Content</label>
                                <input type="number" required placeholder="e.g. 40" value={formData.phosphorus} onChange={e => setFormData({ ...formData, phosphorus: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                                <div className="absolute right-4 top-9 text-slate-400 font-medium">kg/ha</div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Potassium (K) Content</label>
                                <input type="number" required placeholder="e.g. 35" value={formData.potassium} onChange={e => setFormData({ ...formData, potassium: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                                <div className="absolute right-4 top-9 text-slate-400 font-medium">kg/ha</div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><TestTube size={16} className="text-emerald-500" /> Soil pH Level</label>
                                <input type="number" step="0.1" required placeholder="e.g. 6.5" value={formData.ph} onChange={e => setFormData({ ...formData, ph: e.target.value })}
                                    className="w-full pl-4 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                            </motion.div>

                            {/* Climate Section */}
                            <div className="md:col-span-2 text-sm font-bold text-slate-400 uppercase tracking-wider mt-6 mb-2 border-b border-slate-100 pb-2">Climate & Region</div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><Thermometer size={16} className="text-rose-500" /> Temperature</label>
                                <input type="number" step="0.1" required placeholder="e.g. 28" value={formData.temperature} onChange={e => setFormData({ ...formData, temperature: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                                <div className="absolute right-4 top-9 text-slate-400 font-medium">°C</div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><Droplets size={16} className="text-blue-500" /> Humidity</label>
                                <input type="number" step="0.1" required placeholder="e.g. 70" value={formData.humidity} onChange={e => setFormData({ ...formData, humidity: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                                <div className="absolute right-4 top-9 text-slate-400 font-medium">%</div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><Droplets size={16} className="text-cyan-500" /> Soil Moisture</label>
                                <input type="number" step="0.1" required placeholder="e.g. 40" value={formData.moisture} onChange={e => setFormData({ ...formData, moisture: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                                <div className="absolute right-4 top-9 text-slate-400 font-medium">%</div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><MapPin size={16} className="text-violet-500" /> Region Location</label>
                                <input type="text" required placeholder="e.g. Pune, Maharashtra" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })}
                                    className="w-full pl-4 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                            </motion.div>
                        </motion.div>

                        {/* Submit */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
                            className="mt-10"
                        >
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full md:w-auto md:min-w-[300px] flex items-center justify-center gap-3 bg-slate-900 hover:bg-slate-800 text-white py-4 px-8 rounded-2xl mx-auto font-semibold text-lg transition-transform focus:ring-4 focus:ring-slate-900/10 shadow-xl shadow-slate-900/10 active:scale-95 disabled:opacity-70"
                            >
                                {loading ? (
                                    <><Loader2 className="animate-spin" size={24} /> Analyzing Soil Patterns...</>
                                ) : (
                                    <><Sprout size={24} /> Generate AI Recommendations <ArrowRight size={20} /></>
                                )}
                            </button>
                        </motion.div>
                    </form>
                </div>
            </div>
        </div>
    );
}
