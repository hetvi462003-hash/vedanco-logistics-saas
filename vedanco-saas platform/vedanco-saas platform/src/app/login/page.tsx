'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Phone, Lock, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function Login() {
    const router = useRouter();
    const [step, setStep] = useState<'details' | 'otp'>('details');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);

    const [timer, setTimer] = useState(0);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (timer > 0 && step === 'otp') {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [timer, step]);

    const handleGetOtp = async (e: React.FormEvent) => {
        e.preventDefault();

        const indiaMobileRegex = /^[6-9][0-9]{9}$/;
        if (!indiaMobileRegex.test(phone)) {
            alert('Enter a valid mobile number.');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch('http://localhost:5001/api/auth/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mobileNumber: phone })
            });
            const data = await res.json();
            if (res.ok) {
                setStep('otp');
                setTimer(30);
            } else {
                alert(data.message || 'Error sending OTP');
            }
        } catch (error) {
            console.error(error);
            alert('Failed to connect to backend');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('http://localhost:5001/api/auth/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mobileNumber: phone, otp })
            });
            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('vedanco_user_profile', JSON.stringify(data.user));
                router.push('/dashboard');
            } else {
                alert(data.message || 'Invalid OTP');
            }
        } catch (err) {
            console.error('Login Error:', err);
            alert('Verification failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 left-0 w-full h-full z-0 opacity-20 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400 blur-[120px] rounded-full"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-400 blur-[120px] rounded-full"></div>
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Logo */}
                <div className="text-center mb-10">
                    <Link href="/" className="inline-flex items-center gap-3 mb-4 group">
                        <div className="bg-[#1E3A8A] p-3 rounded-[1.2rem] shadow-xl group-hover:rotate-12 transition-transform">
                            <ShieldCheck className="text-[#FBBF24] w-8 h-8" />
                        </div>
                        <div className="text-left">
                            <h1 className="text-2xl font-black text-[#0A192F] tracking-tight leading-none">VEDANCO</h1>
                            <span className="text-[10px] font-black tracking-[0.3em] text-[#FBBF24] uppercase">Logistics</span>
                        </div>
                    </Link>
                    <h2 className="text-2xl font-black text-[#0A192F]">Welcome Back</h2>
                    <p className="text-gray-500 font-medium">India's most secure logistics network</p>
                </div>

                {/* Card */}
                <div className="bg-white rounded-[2.5rem] shadow-2xl p-10 border border-gray-100">
                    {step === 'details' ? (
                        <form onSubmit={handleGetOtp} className="space-y-8">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                                <div className="relative group">
                                    <div className="absolute left-5 top-1/2 -translate-y-1/2 flex items-center gap-2 border-r border-gray-200 pr-3 transition-colors group-focus-within:border-blue-500">
                                        <span className="text-sm font-black text-gray-400 group-focus-within:text-blue-500">+91</span>
                                    </div>
                                    <input
                                        required
                                        type="tel"
                                        value={phone}
                                        maxLength={10}
                                        onChange={(e) => setPhone(e.target.value.replace(/\\D/g, '').slice(0, 10))}
                                        placeholder="98765 43210"
                                        className="w-full pl-20 pr-5 py-5 bg-gray-50 border border-gray-100 rounded-[1.5rem] outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-black text-lg text-[#0A192F] shadow-inner"
                                    />
                                </div>
                            </div>

                            <button
                                disabled={loading || phone.length < 10}
                                type="submit"
                                className="w-full bg-[#1E3A8A] hover:bg-[#0A192F] text-white font-black text-lg py-5 rounded-[1.5rem] shadow-xl shadow-blue-900/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                            >
                                {loading ? <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <>Get OTP <ArrowRight size={20} /></>}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerifyOtp} className="space-y-8 animate-in fade-in slide-in-from-right-10 duration-500">
                            <div className="space-y-4">
                                <div className="text-center">
                                    <p className="text-sm text-gray-500 font-medium">OTP sent to <span className="font-bold text-[#0A192F]">+91 {phone}</span></p>
                                    <button onClick={() => setStep('details')} className="text-xs font-black text-blue-600 hover:underline mt-1">Change Number</button>
                                </div>

                                <div className="flex justify-center gap-3">
                                    <input
                                        required
                                        type="text"
                                        maxLength={6}
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\\D/g, '').slice(0, 6))}
                                        placeholder="------"
                                        className="w-1/2 h-16 text-center tracking-[0.5em] text-2xl font-black bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-[#0A192F]"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <button
                                    disabled={loading}
                                    type="submit"
                                    className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0A192F] font-black text-lg py-5 rounded-[1.5rem] shadow-xl shadow-amber-900/10 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                                >
                                    {loading ? <span className="w-6 h-6 border-2 border-[#0A192F]/30 border-t-[#0A192F] rounded-full animate-spin"></span> : <>Verify & Login <CheckCircle2 size={20} /></>}
                                </button>
                                <div className="text-center">
                                    {timer > 0 ? (
                                        <p className="text-xs font-black text-gray-400">Resend OTP in {timer}s</p>
                                    ) : (
                                        <button onClick={handleGetOtp} type="button" className="text-xs font-black text-[#1E3A8A] hover:underline">Resend OTP</button>
                                    )}
                                </div>
                            </div>
                        </form>
                    )}

                    <div className="mt-10 pt-10 border-t border-gray-50 text-center">
                        <p className="text-gray-500 font-medium text-sm">
                            Don't have an account? <Link href="/register" className="text-[#1E3A8A] font-black hover:underline">Create One</Link>
                        </p>
                    </div>
                </div>

                {/* Trust Footer */}
                <div className="mt-8 flex items-center justify-center gap-8 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
                    <div className="flex items-center gap-2">
                        <Lock size={14} className="text-gray-400" />
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">256-bit SSL</span>
                    </div>
                    <div className="h-1 w-1 bg-gray-300 rounded-full"></div>
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={14} className="text-gray-400" />
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">PCI-DSS Ready</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
