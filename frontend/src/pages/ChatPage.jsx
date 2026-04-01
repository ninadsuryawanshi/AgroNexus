import React from 'react';
import { useLocation, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, TestTube, Thermometer, Droplets, Sprout, ArrowLeft, User } from 'lucide-react';
import PostReportChat from '../components/PostReportChat';

const translations = {
    English: {
        assistant: "Elite Farm Assistant", copilot: "AI Copilot Activated", copilotDesc: "Your AI Copilot has full context of your farm parameters.",
        target: "Target Crop", confidence: "Confidence:", soil: "Soil Profile (NPK)",
        env: "Environment", ph: "Soil pH", temp: "Temp.", moistHum: "Moist/Hum"
    },
    Marathi: {
        assistant: "उत्कृष्ट शेती सहाय्यक", copilot: "AI सक्रिय", copilotDesc: "तुमच्या AI ला तुमच्या शेताची पूर्ण माहिती आहे.",
        target: "निवडलेले पीक", confidence: "खात्री:", soil: "माती (NPK)",
        env: "पर्यावरण", ph: "जमिनीचा सामू (pH)", temp: "तापमान", moistHum: "ओलावा/आर्द्रता"
    },
    Hindi: {
        assistant: "उत्कृष्ट कृषि सहायक", copilot: "AI सक्रिय", copilotDesc: "आपके AI को आपके खेत की पूरी जानकारी है।",
        target: "चयनित फसल", confidence: "निश्चितता:", soil: "मिट्टी (NPK)",
        env: "पर्यावरण", ph: "मिट्टी का पीएच (pH)", temp: "तापमान", moistHum: "नमी/आर्द्रता"
    }
};

export default function ChatPage() {
    const locationState = useLocation();
    const navigate = useNavigate();
    const language = localStorage.getItem('language') || 'English';
    const t = translations[language];

    // Prevent direct access without state
    if (!locationState.state || !locationState.state.report) {
        return <Navigate to="/" />;
    }

    const { report } = locationState.state;
    const env = report.environmental_data;
    const crop = report.selected_crop;
    const username = localStorage.getItem('username') || 'Farmer';

    return (
        <div className="h-screen bg-slate-50 flex flex-col overflow-hidden">
            {/* Header */}
            <nav className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex justify-between items-center shrink-0 z-50">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate(-1)} className="text-slate-400 hover:text-white p-2 hover:bg-slate-800 rounded-xl transition-colors">
                        <ArrowLeft size={20} />
                    </button>
                    <div className="flex items-center gap-3">
                        <div className="bg-emerald-500/20 p-2 rounded-xl text-emerald-400 hidden sm:block">
                            <Sprout size={20} />
                        </div>
                        <div>
                            <div className="font-bold text-lg tracking-tight text-white leading-none">{t.assistant}</div>
                            <div className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mt-1">{t.copilot}</div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Layout */}
            <div className="flex-1 flex flex-col md:flex-row max-w-7xl mx-auto w-full p-4 gap-6 min-h-0">
                
                {/* Context Board (Side Panel) */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="w-full md:w-80 shrink-0 bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-y-auto custom-scrollbar flex flex-col">
                    <div className="p-6 bg-gradient-to-br from-emerald-50 to-green-100/50 border-b border-emerald-100/50 rounded-t-3xl relative overflow-hidden">
                        <div className="absolute right-0 top-0 text-emerald-500/10 translate-x-1/4 -translate-y-1/4"><Sprout size={120} /></div>
                        <div className="w-12 h-12 bg-white/60 shadow-sm text-emerald-600 rounded-full flex items-center justify-center mb-4 relative z-10 backdrop-blur-md">
                            <User size={24} />
                        </div>
                        <h2 className="text-xl font-extrabold text-slate-800 relative z-10">Hi, {username}</h2>
                        <p className="text-sm font-medium text-emerald-800/80 mt-1 relative z-10">{t.copilotDesc}</p>
                    </div>

                    <div className="p-6 space-y-6 flex-1">
                        <div>
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">{t.target}</h3>
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                <div className="font-black text-slate-800 uppercase text-sm mb-1">{crop.variety_name}</div>
                                <div className="text-xs font-medium text-slate-500">{t.confidence} {crop.confidence_score}%</div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">{t.soil}</h3>
                            <div className="grid grid-cols-3 gap-2">
                                <div className="bg-orange-50 p-3 rounded-xl border border-orange-100 text-center lg:px-1">
                                    <div className="text-[10px] sm:text-xs font-black text-orange-400 uppercase">Nit</div>
                                    <div className="font-extrabold text-orange-600 text-lg">{env.nitrogen}</div>
                                </div>
                                <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 text-center lg:px-1">
                                    <div className="text-[10px] sm:text-xs font-black text-blue-400 uppercase">Pho</div>
                                    <div className="font-extrabold text-blue-600 text-lg">{env.phosphorus}</div>
                                </div>
                                <div className="bg-amber-50 p-3 rounded-xl border border-amber-100 text-center lg:px-1">
                                    <div className="text-[10px] sm:text-xs font-black text-amber-400 uppercase">Pot</div>
                                    <div className="font-extrabold text-amber-600 text-lg">{env.potassium}</div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">{t.env}</h3>
                            <div className="space-y-2">
                                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-xs font-semibold text-slate-500 flex items-center gap-2 truncate"><MapPin size={14} className="text-violet-500 shrink-0"/> <span className="truncate max-w-[100px]">{env.location}</span></span>
                                </div>
                                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-xs font-semibold text-slate-500 flex items-center gap-2"><TestTube size={14} className="text-emerald-500"/> {t.ph}</span>
                                    <span className="text-xs font-bold text-slate-800">{env.ph}</span>
                                </div>
                                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-xs font-semibold text-slate-500 flex items-center gap-2"><Thermometer size={14} className="text-rose-500"/> {t.temp}</span>
                                    <span className="text-xs font-bold text-slate-800">{env.temperature}°C</span>
                                </div>
                                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-xs font-semibold text-slate-500 flex items-center gap-2"><Droplets size={14} className="text-cyan-500"/> {t.moistHum}</span>
                                    <span className="text-xs font-bold text-slate-800">{env.moisture}% / {env.humidity}%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Main Chat Area */}
                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 min-h-[500px] md:min-h-0 relative">
                    <PostReportChat reportId={report._id} />
                </motion.div>
                
            </div>
        </div>
    );
}
