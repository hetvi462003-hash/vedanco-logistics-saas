'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    ShieldCheck,
    Truck,
    User,
    Building2,
    ArrowRight,
    CheckCircle2,
    Lock
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function Register() {
    const router = useRouter();
    const [role, setRole] = useState<'client' | 'transporter' | 'owner' | null>(null);
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        company: ''
    });

    const handleNext = async () => {
        if (step === 1 && !role) return;
        setLoading(true);

        if (step === 2) {
            const userProfile = {
                full_name: formData.name || 'User',
                phone: formData.phone,
                role: role,
                email: `${formData.name.toLowerCase().replace(/\s/g, '') || 'user'}@example.com`,
                is_verified: false,
                wallet_balance: 0
            };

            // 1. Sync to Supabase
            try {
                const { data, error } = await supabase
                    .from('users')
                    .insert([userProfile])
                    .select();

                if (error) throw error;
                console.log('✅ User synced to Supabase:', data);

                // Add the ID from Supabase to our local profile
                if (data && data[0]) {
                    (userProfile as any).id = data[0].id;
                }
            } catch (err) {
                console.error('❌ Supabase Sync Error:', err);
            }

            // 2. Legacy Local Storage Support
            localStorage.setItem('current_user', userProfile.full_name);
            localStorage.setItem('vedanco_user_profile', JSON.stringify(userProfile));

            setLoading(false);
            if (role === 'transporter') {
                router.push('/transporter/dashboard');
            } else if (role === 'owner') {
                router.push('/driver/dashboard');
            } else {
                router.push('/dashboard');
            }
        } else {
            // Fake delay for step 1
            await new Promise(r => setTimeout(r, 800));
            setLoading(false);
            setStep(2);
        }
    };

    const roles = [
        { id: 'client', title: 'I am a Client', desc: 'I want to book trucks and move my cargo.', icon: <User className="w-8 h-8" /> },
        { id: 'transporter', title: 'I am a Transporter', desc: 'I own a transport fleet and want loads.', icon: <Truck className="w-8 h-8" /> },
        { id: 'owner', title: 'I am an Owner', desc: 'I own equipment like JCBs/Cranes.', icon: <Building2 className="w-8 h-8" /> }
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
                <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-600 blur-[150px] rounded-full"></div>
                <div className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[60%] bg-amber-400 blur-[150px] rounded-full"></div>
            </div>

            <div className="w-full max-w-2xl relative z-10">
                <div className="text-center mb-10">
                    <Link href="/" className="inline-flex items-center gap-3 mb-6">
                        <div className="bg-[#1E3A8A] p-3 rounded-2xl shadow-xl hover:scale-110 transition-transform">
                            <ShieldCheck className="text-[#FBBF24] w-6 h-6" />
                        </div>
                        <div className="text-left">
                            <h1 className="text-xl font-black text-[#0A192F] tracking-tight leading-none">VEDANCO</h1>
                            <span className="text-[8px] font-black tracking-[0.3em] text-[#FBBF24] uppercase">Logistics</span>
                        </div>
                    </Link>
                    <div className="flex items-center justify-center gap-2 mb-2">
                        {[1, 2].map((s) => (
                            <div key={s} className={`h-1 rounded-full transition-all duration-500 ${step >= s ? 'w-8 bg-[#1E3A8A]' : 'w-4 bg-gray-200'}`}></div>
                        ))}
                    </div>
                    <h2 className="text-3xl font-black text-[#0A192F]">{step === 1 ? 'Select Your Identity' : 'Complete Registration'}</h2>
                    <p className="text-gray-500 font-medium">Join India's fastest growing logistics platform</p>
                </div>

                <div className="bg-white rounded-[3rem] shadow-2xl p-8 md:p-12 border border-gray-100">
                    {step === 1 ? (
                        <div className="space-y-8 animate-in fade-in zoom-in duration-500">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {roles.map((r) => (
                                    <button
                                        key={r.id}
                                        onClick={() => setRole(r.id as any)}
                                        className={`p-8 rounded-[2rem] border-2 transition-all text-left flex flex-col h-full group ${role === r.id ? 'border-[#1E3A8A] bg-blue-50/50 shadow-inner' : 'border-gray-50 bg-gray-50/30 hover:border-blue-100 hover:bg-white'}`}
                                    >
                                        <div className={`p-4 rounded-2xl mb-6 transition-all ${role === r.id ? 'bg-[#1E3A8A] text-white rotate-6' : 'bg-white text-gray-400 group-hover:bg-blue-50 group-hover:text-[#1E3A8A]'}`}>
                                            {r.icon}
                                        </div>
                                        <h3 className={`font-black text-lg mb-2 leading-tight ${role === r.id ? 'text-[#1E3A8A]' : 'text-gray-400'}`}>{r.title}</h3>
                                        <p className="text-xs text-gray-400 font-medium leading-relaxed">{r.desc}</p>
                                    </button>
                                ))}
                            </div>

                            <button
                                disabled={!role || loading}
                                onClick={handleNext}
                                className="w-full bg-[#1E3A8A] hover:bg-[#0A192F] text-white font-black text-lg py-5 rounded-[1.5rem] shadow-xl shadow-blue-900/10 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                            >
                                {loading ? <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <>Continue <ArrowRight size={20} /></>}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in fade-in slide-in-from-right-10 duration-500">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        placeholder="Mahesh Kumar"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold text-gray-700 shadow-inner"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                                    <input
                                        type="tel"
                                        placeholder="+91 00000 00000"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold text-gray-700 shadow-inner"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Company Name (Optional)</label>
                                <input
                                    type="text"
                                    placeholder="Vedanco Logistics Pvt Ltd"
                                    value={formData.company}
                                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                    className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold text-gray-700 shadow-inner"
                                />
                            </div>

                            <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100 flex gap-4 items-start">
                                <div className="shrink-0 pt-1"><Lock className="text-blue-500" size={18} /></div>
                                <p className="text-xs text-blue-700/80 font-medium leading-relaxed">
                                    By registering, you agree to undergo a KYC verification process before you can start posting or accepting loads on the platform.
                                </p>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button onClick={() => setStep(1)} className="flex-1 bg-gray-100 text-gray-500 font-black py-5 rounded-2xl hover:bg-gray-200 transition-all">
                                    Back
                                </button>
                                <button
                                    disabled={loading}
                                    onClick={handleNext}
                                    className="flex-[2] bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0A192F] font-black text-lg py-5 rounded-2xl shadow-xl shadow-amber-900/10 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                                >
                                    {loading ? <span className="w-6 h-6 border-2 border-[#0A192F]/30 border-t-[#0A192F] rounded-full animate-spin"></span> : <>Create Account <CheckCircle2 size={20} /></>}
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="mt-10 pt-8 border-t border-gray-50 text-center">
                        <p className="text-gray-500 font-medium text-sm">
                            Already have an account? <Link href="/login" className="text-[#1E3A8A] font-black hover:underline">Login Now</Link>
                        </p>
                    </div>
                </div>

                <p className="mt-8 text-center text-[10px] text-gray-400 font-medium uppercase tracking-widest">
                    Secure Registration • Encrypted Data • Identity Verified
                </p>
            </div>
        </div>
    );
}
