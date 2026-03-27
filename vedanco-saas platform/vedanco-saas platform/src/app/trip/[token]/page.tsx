'use client';

import { useState, useEffect } from 'react';
import { 
    Truck, 
    MapPin, 
    Camera, 
    ShieldCheck, 
    Navigation, 
    CheckCircle2, 
    Upload,
    PhoneCall,
    AlertCircle
} from 'lucide-react';
import { useParams } from 'next/navigation';

export default function DriverTripHub() {
    const { token } = useParams();
    const [booking, setBooking] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [otp, setOtp] = useState('');
    const [lrImage, setLrImage] = useState<string | null>(null);
    const [deliveryPhoto, setDeliveryPhoto] = useState<string | null>(null);
    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        const loadTrip = () => {
            const bookings = JSON.parse(localStorage.getItem('vedanco_bookings') || '[]');
            const trip = bookings.find((b: any) => b.tripToken === token);
            
            if (trip) {
                setBooking(trip);
            }
            setIsLoading(false);
        };

        loadTrip();
        const interval = setInterval(loadTrip, 3000);
        return () => clearInterval(interval);
    }, [token]);

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const updateStatus = (nextStatus: string, additionalData = {}) => {
        const bookings = JSON.parse(localStorage.getItem('vedanco_bookings') || '[]');
        const updated = bookings.map((b: any) => {
            if (b.tripToken === token) {
                return { ...b, status: nextStatus, ...additionalData };
            }
            return b;
        });
        localStorage.setItem('vedanco_bookings', JSON.stringify(updated));
        setBooking({ ...booking, status: nextStatus, ...additionalData });
        showToast(`Status updated to ${nextStatus}!`);
    };

    const handleStartTrip = () => {
        updateStatus('IN_TRANSIT', { gps_active: true, startTime: new Date().toLocaleString() });
    };

    const handlePickup = () => {
        // Simulate image upload
        setLrImage('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400');
        updateStatus('AT_PICKUP', { lr_image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400' });
    };

    const handleDelivery = () => {
        if (otp.length !== 4) {
            showToast('Enter valid 4-digit client OTP', 'error');
            return;
        }
        // Simulate photo upload
        setDeliveryPhoto('https://images.unsplash.com/photo-1566576721346-d4a3b4eaad5b?auto=format&fit=crop&q=80&w=400');
        updateStatus('DELIVERED', { 
            delivery_photo: 'https://images.unsplash.com/photo-1566576721346-d4a3b4eaad5b?auto=format&fit=crop&q=80&w=400',
            gps_active: false,
            deliveredAt: new Date().toLocaleString()
        });
    };

    if (isLoading) return <div className="min-h-screen bg-[#0A192F] flex items-center justify-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent animate-spin rounded-full"></div></div>;

    if (!booking) return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-8 text-center">
            <AlertCircle size={64} className="text-red-500 mb-6" />
            <h1 className="text-3xl font-black text-[#0A192F] uppercase italic tracking-tighter">GATEWAY CLOSED</h1>
            <p className="text-gray-400 font-bold uppercase text-xs tracking-widest mt-2 max-w-xs">This trip link is either expired or invalid. Please contact Vedanco Operations.</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            {/* Header */}
            <div className="bg-[#0A192F] text-white p-6 sticky top-0 z-10 shadow-2xl">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                            <Truck size={20} />
                        </div>
                        <div>
                            <h1 className="text-xl font-black tracking-tighter italic">VEDANCO TRIP</h1>
                            <p className="text-[10px] text-blue-400 font-black uppercase tracking-widest">Job ID: {booking.id}</p>
                        </div>
                    </div>
                    <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/10">
                        <p className="text-[8px] font-black uppercase tracking-widest leading-none mb-1">Status</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-[#FBBF24]">{booking.status}</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-2 p-3 bg-white/5 rounded-2xl border border-white/5">
                    <MapPin size={14} className="text-blue-400" />
                    <p className="text-[11px] font-bold tracking-tight text-gray-300">{booking.route}</p>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-6 space-y-6 pb-24">
                {/* Truck Info */}
                <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Assigned Vehicle</p>
                        <h2 className="text-xl font-black text-[#0A192F] tracking-tighter">{booking.vehicleNumber || booking.vehicle}</h2>
                    </div>
                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center">
                        <Truck size={24} className="text-blue-600" />
                    </div>
                </div>

                {/* Dynamic Action Area */}
                <div className="space-y-4">
                    {booking.status === 'DRIVER_ASSIGNED' && (
                        <div className="animate-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-blue-600 text-white p-8 rounded-[2.5rem] shadow-2xl shadow-blue-500/20 text-center">
                                <Navigation className="mx-auto mb-4 animate-bounce" size={40} />
                                <h3 className="text-2xl font-black italic tracking-tighter mb-2 uppercase">READY TO DISPATCH?</h3>
                                <p className="text-[10px] font-bold text-blue-100 uppercase tracking-widest opacity-70 mb-8">Click start to activate GPS & notify client</p>
                                <button 
                                    onClick={handleStartTrip}
                                    className="w-full bg-white text-blue-600 font-black py-4 rounded-2xl uppercase tracking-widest shadow-xl active:scale-95 transition-all text-sm"
                                >
                                    START TRIP NOW
                                </button>
                            </div>
                        </div>
                    )}

                    {booking.status === 'IN_TRANSIT' && (
                        <div className="animate-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-[#0A192F] text-white p-8 rounded-[2.5rem] shadow-2xl text-center">
                                <Upload className="mx-auto mb-4" size={40} />
                                <h3 className="text-2xl font-black italic tracking-tighter mb-2 uppercase text-blue-400">AT PICKUP POINT?</h3>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest opacity-70 mb-8">Upload Loading Receipt (LR) to proceed</p>
                                <button 
                                    onClick={handlePickup}
                                    className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl uppercase tracking-widest shadow-xl active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
                                >
                                    <Camera size={18} /> UPLOAD LR PHOTO
                                </button>
                            </div>
                        </div>
                    )}

                    {booking.status === 'AT_PICKUP' && (
                        <div className="animate-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-blue-100 text-center">
                                <ShieldCheck className="mx-auto mb-4 text-[#1E3A8A]" size={40} />
                                <h3 className="text-2xl font-black italic tracking-tighter mb-2 uppercase text-[#1E3A8A]">DELIVERY CONFIRMATION</h3>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-8 italic">Enter the 4-digit code provided by the client</p>
                                
                                <div className="space-y-4">
                                    <input 
                                        type="number" 
                                        maxLength={4}
                                        placeholder="Enter OTP"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        className="w-full text-center text-4xl font-black bg-gray-50 py-6 rounded-3xl border-2 border-transparent focus:border-blue-600 transition-all tracking-[0.5em] text-[#0A192F]"
                                    />
                                    <button 
                                        onClick={handleDelivery}
                                        className="w-full bg-[#1E3A8A] text-white font-black py-4 rounded-2xl uppercase tracking-widest shadow-xl active:scale-95 transition-all text-sm"
                                    >
                                        COMPLETE DELIVERY
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {booking.status === 'DELIVERED' && (
                        <div className="bg-green-500 text-white p-10 rounded-[3rem] text-center shadow-2xl shadow-green-500/20 animate-in zoom-in-95 duration-500">
                            <CheckCircle2 className="mx-auto mb-5" size={64} />
                            <h3 className="text-3xl font-black italic tracking-tighter uppercase mb-2">JOB COMPLETED</h3>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-green-100 opacity-80">Payment release request sent to Admin</p>
                        </div>
                    )}
                </div>

                {/* Operations Contact */}
                <div className="pt-8 border-t border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Operational Support</p>
                        <div className="h-px bg-gray-100 flex-1 ml-4"></div>
                    </div>
                    <button 
                        onClick={() => window.location.href = 'tel:+918000000000'}
                        className="w-full flex items-center justify-between bg-white px-6 py-5 rounded-[1.5rem] border border-gray-100 hover:border-blue-200 transition-all shadow-sm"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center text-red-600">
                                <PhoneCall size={20} />
                            </div>
                            <div className="text-left">
                                <p className="font-black text-[#0A192F] text-sm">24/7 Vedanco Hotline</p>
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest underline decoration-red-200">Emergency & Route Audit</p>
                            </div>
                        </div>
                        <CheckCircle2 size={16} className="text-green-500" />
                    </button>
                </div>
            </div>

            {/* Global Notify Layer */}
            {toast && (
                <div className="fixed bottom-24 left-6 right-6 z-50 animate-in slide-in-from-bottom-8 duration-500">
                    <div className={`px-6 py-4 rounded-2xl shadow-2xl backdrop-blur-3xl border flex items-center gap-3 ${toast.type === 'success' ? 'bg-green-600 text-white border-green-500' : 'bg-red-600 text-white border-red-500'}`}>
                        <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                        <span className="font-bold text-xs uppercase tracking-tight">{toast.message}</span>
                    </div>
                </div>
            )}
        </div>
    );
}
