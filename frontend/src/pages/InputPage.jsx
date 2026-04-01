import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Thermometer, Droplets, MapPin, TestTube, Sprout, ArrowRight, Loader2, LogOut, Navigation, Lightbulb } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

const translations = {
    English: {
        greetingMorn: "Good Morning", greetingAft: "Good Afternoon", greetingEve: "Good Evening",
        desc: "Let's analyze your farm's current parameters to engineer a highly optimized, AI-driven cultivation strategy.",
        soilMacro: "Soil Macronutrients", soilSub: "Input exact NPK tracking levels",
        nitrogen: "Nitrogen (N) Content", phosphorus: "Phosphorus (P) Content", potassium: "Potassium (K) Content",
        ph: "Soil pH Level", climate: "Climate & Environment", climateSub: "Local geographic and weather conditions",
        temp: "Temperature", humidity: "Humidity", moisture: "Soil Moisture", location: "Region Location",
        autoDetect: "Auto-Detect", tipTitle: "Precision Rice Farming Tip",
        tip: "Testing your soil's macronutrient levels (NPK) is paramount for high-yield rice crops. Excess Nitrogen can lead to immense vegetative growth, increasing susceptibility to crop lodging and severe diseases like blast.",
        analyze: "Analyzing Soil Patterns...", generate: "Generate AI Recommendations", signOut: "Sign Out"
    },
    Marathi: {
        greetingMorn: "शुभ सकाळ", greetingAft: "शुभ दुपार", greetingEve: "शुभ संध्याकाळ",
        desc: "अचूक पीक लागवड धोरण मिळवण्यासाठी तुमच्या शेताची सध्याची स्थिती प्रविष्ट करा.",
        soilMacro: "मातीतील मुख्य पोषक तत्त्वे (NPK)", soilSub: "अधिक अचूकतेसाठी N-P-K चे प्रमाण टाका",
        nitrogen: "नायट्रोजन (N) प्रमाण", phosphorus: "फॉस्फरस (P) प्रमाण", potassium: "पोटॅशियम (K) प्रमाण",
        ph: "जमिनीचा सामू (pH)", climate: "हवामान आणि पर्यावरण", climateSub: "स्थानिक हवामान आणि स्थान",
        temp: "तापमान", humidity: "आर्द्रता (Humidity)", moisture: "मातीतील ओलावा", location: "तुमचे क्षेत्र / गाव",
        autoDetect: "स्थान शोधा", tipTitle: "महत्त्वाची शेती टीप",
        tip: "अधिक भात उत्पादनासाठी NPK चे योग्य प्रमाण आवश्यक आहे. जास्त नायट्रोजनमुळे पिकाची फक्त वाढ होते, परंतु रोगराई वाढण्याची आणि पीक कोसळण्याची शक्यता जास्त असते.",
        analyze: "विश्लेषण करत आहे...", generate: "AI शिफारसी मिळवा", signOut: "लॉग आउट"
    },
    Hindi: {
        greetingMorn: "सुप्रभात", greetingAft: "शुभ दोपहर", greetingEve: "शुभ संध्या",
        desc: "सटीक फसल खेती रणनीति प्राप्त करने के लिए अपने खेत के वर्तमान मापदंडों को दर्ज करें।",
        soilMacro: "मिट्टी के मुख्य पोषक तत्व (NPK)", soilSub: "सटीक N-P-K स्तर दर्ज करें",
        nitrogen: "नाइट्रोजन (N) मात्रा", phosphorus: "फास्फोरस (P) मात्रा", potassium: "पोटेशियम (K) मात्रा",
        ph: "मिट्टी का पीएच (pH)", climate: "जलवायु और पर्यावरण", climateSub: "स्थानीय मौसम और स्थिति",
        temp: "तापमान", humidity: "नमी (Humidity)", moisture: "मिट्टी की नमी", location: "आपका क्षेत्र / गांव",
        autoDetect: "स्थान खोजें", tipTitle: "खेती के लिए महत्वपूर्ण सुझाव",
        tip: "अधिक चावल उत्पादन के लिए NPK का सही संतुलन आवश्यक है। बहुत अधिक नाइट्रोजन फसल की ऊंचाई तो बढ़ाता है लेकिन बीमारियों का खतरा और फसल गिरने की संभावना बढ़ जाती है।",
        analyze: "विश्लेषण हो रहा है...", generate: "AI सिफारिशें प्राप्त करें", signOut: "लॉग आउट"
    }
};

export default function InputPage() {
    const navigate = useNavigate();
    const username = localStorage.getItem('username') || 'Farmer';
    
    const [language, setLanguage] = useState(localStorage.getItem('language') || 'English');
    const t = translations[language];

    const hour = new Date().getHours();
    const greeting = hour < 12 ? t.greetingMorn : hour < 18 ? t.greetingAft : t.greetingEve;

    const [loading, setLoading] = useState(false);
    const [detectingLocation, setDetectingLocation] = useState(false);
    const [formData, setFormData] = useState({
        ph: '', nitrogen: '', phosphorus: '', potassium: '',
        moisture: '', temperature: '', humidity: '', location: ''
    });

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/auth');
    };

    const handleDetectLocation = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser");
            return;
        }
        setDetectingLocation(true);
        navigator.geolocation.getCurrentPosition(async (position) => {
            try {
                const { latitude, longitude } = position.coords;
                const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                const data = await res.json();
                const city = data.address?.city || data.address?.town || data.address?.village || data.address?.county;
                const state = data.address?.state;
                if (city && state) {
                    setFormData(prev => ({ ...prev, location: `${city}, ${state}` }));
                } else {
                    setFormData(prev => ({ ...prev, location: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}` }));
                }
            } catch (err) {
                setFormData(prev => ({ ...prev, location: `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}` }));
            } finally {
                setDetectingLocation(false);
            }
        }, () => {
            alert("Unable to retrieve your location. Please ensure location permissions are granted.");
            setDetectingLocation(false);
        });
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
            location: formData.location,
            language: language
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
                <div className="flex gap-2 bg-slate-100 p-1 rounded-full">
                    {['English', 'Marathi', 'Hindi'].map(lang => (
                        <button key={lang} onClick={() => { setLanguage(lang); localStorage.setItem('language', lang); }} className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${language === lang ? 'bg-white text-green-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                            {lang === 'English' ? 'EN' : lang === 'Marathi' ? 'मराठी' : 'हिंदी'}
                        </button>
                    ))}
                </div>
                <button onClick={handleLogout} className="text-slate-500 hover:text-red-500 transition-colors flex items-center gap-2 text-sm font-medium bg-slate-100 hover:bg-red-50 px-4 py-2 rounded-full">
                    <LogOut size={16} /> {t.signOut}
                </button>
            </nav>

            {/* Hero Header */}
            <div className="bg-gradient-to-b from-green-600 to-emerald-800 text-white pt-20 pb-40 px-4 text-center">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6"
                >
                    {greeting}, {username}!
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
                    className="text-emerald-100 max-w-2xl mx-auto text-lg md:text-xl font-medium"
                >
                    {t.desc}
                </motion.p>
            </div>

            {/* Main Form */}
            <div className="max-w-4xl mx-auto px-4 -mt-24 relative z-10">
                <form onSubmit={handleSubmit} className="space-y-8">
                    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
                        
                        {/* NPK Card */}
                        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-6 md:p-10 border border-slate-100">
                            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100">
                                <div className="bg-yellow-100 p-2.5 rounded-xl text-yellow-600"><TestTube size={24} /></div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">{t.soilMacro}</h2>
                                    <p className="text-sm text-slate-500 font-medium">{t.soilSub}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2">{t.nitrogen}</label>
                                <input type="number" required placeholder="e.g. 50" value={formData.nitrogen} onChange={e => setFormData({ ...formData, nitrogen: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                                <div className="absolute right-4 top-9 text-slate-400 font-medium">kg/ha</div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2">{t.phosphorus}</label>
                                <input type="number" required placeholder="e.g. 40" value={formData.phosphorus} onChange={e => setFormData({ ...formData, phosphorus: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                                <div className="absolute right-4 top-9 text-slate-400 font-medium">kg/ha</div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2">{t.potassium}</label>
                                <input type="number" required placeholder="e.g. 35" value={formData.potassium} onChange={e => setFormData({ ...formData, potassium: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                                <div className="absolute right-4 top-9 text-slate-400 font-medium">kg/ha</div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><TestTube size={16} className="text-emerald-500" /> {t.ph}</label>
                                <input type="number" step="0.1" required placeholder="e.g. 6.5" value={formData.ph} onChange={e => setFormData({ ...formData, ph: e.target.value })}
                                    className="w-full pl-4 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                            </motion.div>
                            </div>
                        </div>

                        {/* Climate Card */}
                        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-6 md:p-10 border border-slate-100">
                            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100">
                                <div className="bg-blue-100 p-2.5 rounded-xl text-blue-600"><Thermometer size={24} /></div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">{t.climate}</h2>
                                    <p className="text-sm text-slate-500 font-medium">{t.climateSub}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><Thermometer size={16} className="text-rose-500" /> {t.temp}</label>
                                <input type="number" step="0.1" required placeholder="e.g. 28" value={formData.temperature} onChange={e => setFormData({ ...formData, temperature: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                                <div className="absolute right-4 top-9 text-slate-400 font-medium">°C</div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><Droplets size={16} className="text-blue-500" /> {t.humidity}</label>
                                <input type="number" step="0.1" required placeholder="e.g. 70" value={formData.humidity} onChange={e => setFormData({ ...formData, humidity: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                                <div className="absolute right-4 top-9 text-slate-400 font-medium">%</div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><Droplets size={16} className="text-cyan-500" /> {t.moisture}</label>
                                <input type="number" step="0.1" required placeholder="e.g. 40" value={formData.moisture} onChange={e => setFormData({ ...formData, moisture: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                                <div className="absolute right-4 top-9 text-slate-400 font-medium">%</div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="relative group">
                                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center justify-between">
                                    <span className="flex items-center gap-2"><MapPin size={16} className="text-violet-500" /> {t.location}</span>
                                    <button type="button" onClick={handleDetectLocation} disabled={detectingLocation} className="text-xs text-violet-600 font-bold hover:bg-violet-100 flex items-center gap-1 bg-violet-50 px-2.5 py-1.5 rounded-lg transition-colors disabled:opacity-50">
                                        {detectingLocation ? <Loader2 size={12} className="animate-spin" /> : <Navigation size={12} />}
                                        {t.autoDetect}
                                    </button>
                                </label>
                                <input type="text" required placeholder="e.g. Pune, Maharashtra" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })}
                                    className="w-full pl-4 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium text-slate-700" />
                            </motion.div>
                            </div>
                        </div>

                        {/* Rice Knowledge Tip */}
                        <motion.div variants={itemVariants} className="mt-8 bg-amber-50 border border-amber-100/50 rounded-2xl p-5 flex items-start gap-4 shadow-sm shadow-amber-100/20">
                            <div className="bg-amber-100 p-2 rounded-xl shrink-0"><Lightbulb size={20} className="text-amber-600" /></div>
                            <div>
                                <h4 className="font-bold text-amber-900 text-sm mb-1">{t.tipTitle}</h4>
                                <p className="text-amber-800/80 text-sm font-medium leading-relaxed">
                                    {t.tip}
                                </p>
                            </div>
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
                                    <><Loader2 className="animate-spin" size={24} /> {t.analyze}</>
                                ) : (
                                    <><Sprout size={24} /> {t.generate} <ArrowRight size={20} /></>
                                )}
                            </button>
                        </motion.div>
                    </motion.div>
                </form>
            </div>
        </div>
    );
}
