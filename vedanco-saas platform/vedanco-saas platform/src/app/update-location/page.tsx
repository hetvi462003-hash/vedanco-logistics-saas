'use client';

import { useState, useEffect } from 'react';
import { Truck, Navigation, ShieldCheck, AlertCircle, PhoneCall } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

export default function UpdateLocation() {
    const searchParams = useSearchParams();
    const shipmentId = searchParams.get('shipmentId');
    const [status, setStatus] = useState<'idle' | 'tracking' | 'error'>('idle');
    const [lastUpdated, setLastUpdated] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!shipmentId) {
            setError('Shipment ID missing in URL');
            setStatus('error');
            return;
        }

        let watchId: number;

        const startTracking = () => {
            if (!navigator.geolocation) {
                setError('Geolocation is not supported by your browser');
                setStatus('error');
                return;
            }

            setStatus('tracking');
            
            watchId = navigator.geolocation.watchPosition(
                async (position) => {
                    try {
                        const { latitude, longitude } = position.coords;
                        
                        // Send to backend
                        await fetch('http://localhost:5001/api/tracking/update', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                shipmentId,
                                latitude,
                                longitude
                            })
                        });

                        setLastUpdated(new Date().toLocaleTimeString());
                        setError(null);
                    } catch (err) {
                        console.error('Failed to update location:', err);
                        setError('Backend connection error');
                    }
                },
                (err) => {
                    setError(err.message);
                    setStatus('error');
                },
                {
                    enableHighAccuracy: true,
                    maximumAge: 5000,
                    timeout: 10000
                }
            );
        };

        startTracking();

        return () => {
            if (watchId) navigator.geolocation.clearWatch(watchId);
        };
    }, [shipmentId]);

    return (
        <div className="min-h-screen bg-[#0A192F] text-white p-8 flex flex-col items-center justify-center font-sans tracking-tight">
            {/* Animated Glow Backdrop */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 blur-[120px] -mr-32 -mt-32"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-600/10 blur-[120px] -ml-32 -mb-32"></div>
            </div>

            <div className="relative z-10 w-full max-w-sm space-y-10 text-center">
                {/* Header Icon */}
                <div className="relative inline-block">
                    <div className="absolute -inset-8 bg-blue-500/20 rounded-full blur-2xl animate-pulse"></div>
                    <div className="relative w-24 h-24 bg-gradient-to-br from-blue-600 to-blue-800 rounded-[2rem] shadow-2xl flex items-center justify-center border border-blue-400/30 transform -rotate-12 animate-in zoom-in-50 duration-700">
                        <Truck size={48} className="text-white drop-shadow-xl" />
                    </div>
                    {status === 'tracking' && (
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-4 border-[#0A192F] shadow-lg animate-bounce"></div>
                    )}
                </div>

                {/* Identity Information */}
                <div>
                    <h1 className="text-3xl font-black tracking-tighter italic uppercase mb-2">VEDANCO TRACKING</h1>
                    <p className="text-[10px] text-blue-400 font-black uppercase tracking-[0.3em] font-mono leading-none">Shipment Gateway Hub</p>
                </div>

                {/* Main Action Banner */}
                <div className="bg-white/5 border border-white/10 p-8 rounded-[3rem] backdrop-blur-3xl shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-1000">
                    <div className="mb-6">
                        <p className="text-[10px] font-black text-blue-300 uppercase tracking-widest mb-1 italic opacity-70">Active Consignment</p>
                        <h2 className="text-2xl font-black tracking-tighter text-[#FBBF24]">{shipmentId || 'VED-XXXXXX'}</h2>
                    </div>

                    {status === 'tracking' ? (
                        <div className="space-y-6">
                            <div className="flex items-center justify-center gap-3 py-4 px-6 bg-green-500/10 border border-green-500/20 rounded-2xl text-green-400 animate-pulse">
                                <Navigation size={18} className="fill-green-400" />
                                <span className="font-black text-xs uppercase tracking-widest leading-none">GPS ACTIVE & BROADCASTING</span>
                            </div>
                            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest italic">Last Synced: {lastUpdated || 'Initialising...'}</p>
                            <div className="p-4 bg-white/5 rounded-2xl border border-white/5 text-left">
                                <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1 leading-none">Instructions</p>
                                <p className="text-[10px] font-medium text-blue-100/70 leading-relaxed italic">Keep this page open on your browser while driving. Your position is being shared with the client for cargo safety.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="flex items-center justify-center gap-3 py-4 px-6 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400">
                                <AlertCircle size={18} />
                                <span className="font-black text-xs uppercase tracking-widest leading-none">TRACKING PAUSED</span>
                            </div>
                            <p className="text-[10px] font-bold text-gray-300 px-4 leading-relaxed">{error || 'Please allow location access to start tracking.'}</p>
                            <button 
                                onClick={() => window.location.reload()}
                                className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl uppercase tracking-widest shadow-xl hover:bg-blue-500 transition-all active:scale-95"
                            >
                                RE-AUTHORISE GPS
                            </button>
                        </div>
                    )}
                </div>

                {/* Security Badge */}
                <div className="flex items-center justify-center gap-2 opacity-30">
                    <ShieldCheck size={14} />
                    <span className="text-[9px] font-black uppercase tracking-widest">End-to-End Encrypted Coordination</span>
                </div>

                {/* Footer Contact */}
                <div className="pt-10 border-t border-white/5">
                   <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4">Operations Support</p>
                   <button 
                        onClick={() => window.location.href = 'tel:+918000000000'}
                        className="flex items-center justify-center gap-3 w-full py-4 rounded-2xl border border-white/10 hover:bg-white/5 transition-all text-xs font-black uppercase tracking-widest"
                    >
                        <PhoneCall size={16} className="text-blue-400" /> Call Control Center
                   </button>
                </div>
            </div>
        </div>
    );
}
