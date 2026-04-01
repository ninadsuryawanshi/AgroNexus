import React, { useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Leaf, Award, ArrowRight, Activity, Sprout, Loader2 } from 'lucide-react';
import axios from 'axios';

const translations = {
    English: {
        title: "Analysis Complete",
        desc: "Based on your soil and climate data, our LLM agents highly recommend these 3 crops.",
        rank: "Rank", match: "Match", generating: "Generating Pipeline...",
        run: "Run Full Analysis Pipeline"
    },
    Marathi: {
        title: "विश्लेषण पूर्ण झाले",
        desc: "तुमच्या माती आणि हवामानाच्या आधारावर, खालील ३ पिकांची शिफारस केली जाते.",
        rank: "क्रमांक", match: "साम्य", generating: "माहिती तयार करत आहे...",
        run: "संपूर्ण अहवाल मिळवा"
    },
    Hindi: {
        title: "विश्लेषण पूरा हुआ",
        desc: "आपकी मिट्टी और जलवायु के आधार पर, यह 3 फसलें सबसे उपयुक्त हैं।",
        rank: "रैंक", match: "मैच", generating: "रिपोर्ट बन रही है...",
        run: "पूरी रिपोर्ट प्राप्त करें"
    }
};

export default function SelectionPage() {
    const locationState = useLocation();
    const navigate = useNavigate();
    const [selectedCropIndex, setSelectedCropIndex] = useState(null);
    const [loading, setLoading] = useState(false);
    const language = localStorage.getItem('language') || 'English';
    const t = translations[language];

    // Guard routing if directly accessed without completing Phase 1
    if (!locationState.state || !locationState.state.recommendations) {
        return <Navigate to="/" />;
    }

    const { recommendations, env_data } = locationState.state;

    const handleProceed = async () => {
        if (selectedCropIndex === null) return;

        setLoading(true);
        const selectedCrop = recommendations[selectedCropIndex];
        const payload = {
            env_data: env_data,
            selected_crop: selectedCrop
        };

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('http://localhost:8000/api/generate_report', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            navigate('/dashboard', { state: { report: response.data.data } });
        } catch (err) {
            alert("Failed to generate report.");
        } finally {
            setLoading(false);
        }
    };

    const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.15 } } };
    const cardVariants = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { type: "spring" } } };

    return (
        <div className="min-h-screen bg-slate-50 relative pb-24">
            <div className="bg-slate-900 text-white pt-16 pb-32 px-4 text-center">
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="inline-flex items-center justify-center p-3 bg-white/10 backdrop-blur-md rounded-2xl mb-6 border border-white/20">
                    <Activity className="text-emerald-400" size={28} />
                </motion.div>
                <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
                    {t.title}
                </motion.h1>
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-slate-400 max-w-xl mx-auto text-lg">
                    {t.desc}
                </motion.p>
            </div>

            <div className="max-w-6xl mx-auto px-4 -mt-20 relative z-10">
                <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {recommendations.map((crop, index) => {
                        const isSelected = selectedCropIndex === index;
                        const rankColors = [
                            "from-amber-400 to-orange-500 text-white shadow-orange-500/30", // Rank 1 (Gold/Orange focus)
                            "from-slate-300 to-slate-400 text-slate-800 shadow-slate-400/20", // Rank 2 (Silver)
                            "from-amber-700 to-amber-900 text-white shadow-amber-900/20"  // Rank 3 (Bronze)
                        ];

                        return (
                            <motion.div
                                key={index}
                                variants={cardVariants}
                                whileHover={{ y: -8 }}
                                onClick={() => setSelectedCropIndex(index)}
                                className={`relative overflow-hidden cursor-pointer rounded-3xl bg-white border-2 transition-all duration-300 ${isSelected ? 'border-green-500 shadow-2xl shadow-green-500/20 scale-[1.02]' : 'border-slate-100 shadow-xl shadow-slate-200/50 hover:border-green-200'}`}
                            >
                                {/* Selection Indicator */}
                                <div className={`absolute top-4 right-4 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? 'border-green-500 bg-green-500' : 'border-slate-300'}`}>
                                    {isSelected && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                                </div>

                                <div className="p-8">
                                    {/* Rank Badge */}
                                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-6 shadow-lg bg-gradient-to-r ${rankColors[index] || rankColors[0]}`}>
                                        <Award size={14} /> {t.rank} {crop.rank || index + 1}
                                    </div>

                                    <h3 className="text-2xl font-bold text-slate-800 mb-2">{crop.variety_name}</h3>

                                    <div className="flex items-center gap-2 mb-6">
                                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${crop.confidence_score}%` }}
                                                transition={{ delay: 0.5, duration: 1 }}
                                                className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
                                            />
                                        </div>
                                        <span className="text-sm font-bold text-slate-700">{crop.confidence_score}% {t.match}</span>
                                    </div>

                                    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 mb-4 h-auto min-h-[140px]">
                                        <div className="text-sm text-slate-700 leading-relaxed space-y-3">
                                            {crop.reasoning?.split('\n').filter(p => p.trim()).map((paragraph, pIdx) => (
                                                <p key={pIdx} className="font-medium">{paragraph}</p>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </motion.div>

                {/* Floating Action Button */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: selectedCropIndex !== null ? 1 : 0, y: selectedCropIndex !== null ? 0 : 50 }}
                    className="fixed bottom-8 left-0 right-0 p-4 pointer-events-none z-50 flex justify-center"
                >
                    <div className="pointer-events-auto">
                        <button
                            onClick={handleProceed}
                            disabled={selectedCropIndex === null || loading}
                            className="bg-green-600 hover:bg-green-700 text-white py-4 px-10 rounded-full font-bold text-lg shadow-2xl shadow-green-600/40 flex items-center gap-3 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                        >
                            {loading ? (
                                <><Loader2 className="animate-spin" size={24} /> {t.generating}</>
                            ) : (
                                <>{t.run} <ArrowRight size={22} /></>
                            )}
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
