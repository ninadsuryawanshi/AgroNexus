import React, { useState } from 'react';
import { useLocation, Navigate, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Sprout, LogOut, FileText, CheckCircle, TrendingUp, DollarSign, Calendar, Info, Activity, Bot } from 'lucide-react';
import PostReportChat from '../components/PostReportChat';

export default function ReportDashboard() {
    const locationState = useLocation();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');

    if (!locationState.state || !locationState.state.report) {
        return <Navigate to="/" />;
    }

    const { report } = locationState.state;
    const market = report.market_analysis;
    const plan = report.cultivation_plan;

    // Formatting Pie Chart Data
    // MarketAnalysisAgent returns { market_analysis: [{ nutritional_chart_data, market_price_trend, ... }] }
    const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#cbd5e1'];
    let nutritionData = [];
    const marketEntry = market?.market_analysis?.[0];
    if (marketEntry?.nutritional_chart_data) {
        nutritionData = marketEntry.nutritional_chart_data.map(item => ({
            name: item.nutrient,
            value: parseFloat(item.amount) || 0
        })).filter(item => item.value > 0);
    } else if (market?.nutrition_profile) {
        // Fallback for legacy/alternative format
        nutritionData = Object.entries(market.nutrition_profile).map(([key, value]) => ({
            name: key.replace(/_/g, ' ').toUpperCase(),
            value: parseFloat(value) || 0
        })).filter(item => item.value > 0);
    }

    let marketTrends = [];
    if (marketEntry?.market_price_trend) {
        marketTrends = marketEntry.market_price_trend.map((point, index) => ({
            month: point.month || `M${index + 1}`,
            price: point.price_per_quintal
        }));
    } else if (market?.historical_data_points) {
        // Fallback for legacy/alternative format
        marketTrends = market.historical_data_points.map((point, index) => ({
            month: point.month || `M${index + 1}`,
            price: point.price
        }));
    }

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/auth');
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            {/* Navigation */}
            <nav className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-xl">
                <div className="flex items-center gap-2">
                    <div className="bg-emerald-500/20 p-2 rounded-xl text-emerald-400">
                        <Sprout size={24} />
                    </div>
                    <span className="font-bold text-xl tracking-tight text-white">AgroNexus OS</span>
                </div>
                <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 transition-colors flex items-center gap-2 text-sm font-medium bg-slate-800 hover:bg-slate-800/80 px-4 py-2 rounded-full">
                    <LogOut size={16} /> Exit Session
                </button>
            </nav>

            {/* Header Banner */}
            <div className="bg-slate-900 text-white pt-10 pb-28 px-6 text-center border-b border-slate-800">
                <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold uppercase tracking-widest text-sm mb-4">
                    Intelligence Report Generated
                </div>
                <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-5xl font-extrabold tracking-tight">
                    {report.selected_crop.variety_name}
                </motion.h1>
                <p className="text-slate-400 mt-4 max-w-2xl mx-auto italic font-medium">
                    "{market?.market_overview}"
                </p>
            </div>

            <div className="max-w-7xl mx-auto px-4 -mt-16 relative z-10 space-y-8">

                {/* Tab Navigation */}
                <div className="flex justify-center mb-8">
                    <div className="bg-white p-1.5 rounded-2xl shadow-xl shadow-slate-200/50 inline-flex border border-slate-100">
                        {['overview', 'charts', 'timeline', 'chat'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`capitalize px-6 py-3 rounded-xl font-bold text-sm transition-all flex border border-transparent items-center gap-2 ${activeTab === tab ? 'bg-emerald-50 text-emerald-700 shadow-sm border-emerald-100' : 'text-slate-500 hover:bg-slate-50'}`}
                            >
                                {tab === 'overview' && <FileText size={18} />}
                                {tab === 'charts' && <TrendingUp size={18} />}
                                {tab === 'timeline' && <Calendar size={18} />}
                                {tab === 'chat' && <Bot size={18} />}
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                <AnimatePresence mode="wait">

                    {/* OVERVIEW TAB */}
                    {activeTab === 'overview' && (
                        <motion.div key="overview" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="grid grid-cols-1 md:grid-cols-3 gap-6">

                            {/* Economics Card */}
                            <div className="col-span-1 md:col-span-2 bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-200/30">
                                <h2 className="text-xl font-extrabold text-slate-800 mb-6 flex items-center gap-3"><DollarSign className="text-emerald-500" /> Economic Projection</h2>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl">
                                        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Demand Rating</div>
                                        <div className="text-2xl font-black text-slate-800">{marketEntry?.demand_status || 'N/A'}</div>
                                    </div>
                                    <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl">
                                        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Expected Price</div>
                                        <div className="text-2xl font-black text-emerald-600">₹{marketEntry?.expected_price_per_quintal || '---'} /q</div>
                                    </div>
                                    <div className="col-span-2 bg-emerald-50 border border-emerald-100 p-5 rounded-2xl mt-2 flex gap-4">
                                        <Info className="text-emerald-500 shrink-0" />
                                        <div>
                                            <div className="text-emerald-900 font-bold mb-1">Economic Recommendation</div>
                                            <p className="text-emerald-700/80 text-sm leading-relaxed">{marketEntry?.economic_recommendation || 'Consulting market indices...'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Suitability Fact */}
                            <div className="col-span-1 bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-slate-900/20">
                                <div className="absolute -right-10 -top-10 text-white/5"><Sprout size={160} /></div>
                                <h2 className="text-xl font-extrabold mb-6 flex items-center gap-3 relative z-10"><CheckCircle className="text-emerald-400" /> Why this crop?</h2>
                                <p className="text-slate-300 leading-relaxed font-medium text-sm relative z-10">
                                    {report.selected_crop.reasoning}
                                </p>
                            </div>
                        </motion.div>
                    )}

                    {/* CHARTS TAB */}
                    {activeTab === 'charts' && (
                        <motion.div key="charts" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* Nutrition Pie */}
                            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-200/30">
                                <h2 className="text-xl font-extrabold text-slate-800 mb-6 flex items-center gap-3"><Activity className="text-blue-500" /> Nutritional Breakdown</h2>
                                <div className="h-80 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={nutritionData} cx="50%" cy="50%" innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value">
                                                {nutritionData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip formatter={(value) => `${value}g`} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)' }} />
                                            <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Price Trends Bar */}
                            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-200/30">
                                <h2 className="text-xl font-extrabold text-slate-800 mb-6 flex items-center gap-3"><TrendingUp className="text-amber-500" /> Historical Price Trend</h2>
                                <div className="h-80 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={marketTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                            <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                            <Bar dataKey="price" fill="#10b981" radius={[6, 6, 6, 6]} barSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* TIMELINE TAB */}
                    {activeTab === 'timeline' && (
                        <motion.div key="timeline" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-3xl p-10 border border-slate-100 shadow-xl shadow-slate-200/30">
                            <h2 className="text-2xl font-extrabold text-slate-800 mb-10 flex items-center gap-3"><Calendar className="text-violet-500" /> Execution Strategy</h2>

                            <div className="max-w-4xl mx-auto space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                                {plan?.cultivation_plan?.timeline_steps?.map((step, index) => (
                                    <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                        <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-slate-900 text-white shadow-lg shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 font-black">
                                            {step.step_number}
                                        </div>

                                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-6 rounded-3xl bg-slate-50 border border-slate-100 shadow-md group-hover:border-emerald-200 group-hover:shadow-emerald-500/10 transition-all">
                                            <h3 className="font-bold text-slate-800 text-lg mb-2">{step.title}</h3>
                                            <p className="text-slate-600 text-sm leading-relaxed mb-4">{step.description}</p>

                                            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex gap-3 items-start">
                                                <Sprout size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                                                <div>
                                                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 mb-0.5">Sustainable Practice</div>
                                                    <div className="text-sm font-medium text-emerald-800/80 leading-snug">{step.sustainable_practice}</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* CHAT TAB */}
                    {activeTab === 'chat' && (
                        <motion.div key="chat" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="max-w-4xl mx-auto">
                            <PostReportChat reportId={report._id} />
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>
        </div>
    );
}

