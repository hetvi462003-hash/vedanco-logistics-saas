'use client';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense, useState } from 'react';
import Navbar from '@/components/Navbar';
import {
    MapPin, Truck, Package, Calendar, ShieldCheck, CheckCircle,
    CreditCard, Wallet, ChevronRight, ArrowLeft, Clock, FileText, User, Mail, Navigation
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

function BookingConfirmContent() {
    const params = useSearchParams();
    const router = useRouter();
    const [paymentMethod, setPaymentMethod] = useState<'escrow' | 'upi' | 'card'>('escrow');
    const [confirmed, setConfirmed] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isSavingToDb, setIsSavingToDb] = useState(false);

    // Retrieve booking params passed via query string
    const serviceType = params.get('serviceType') || 'truck';
    const pickup = params.get('pickup') || 'N/A';
    const drop = params.get('drop') || 'N/A';
    const material = params.get('material') || 'N/A';
    const weight = params.get('weight') || 'N/A';
    const vehicle = params.get('vehicle') || 'N/A';
    const date = params.get('date') || 'N/A';
    const clientName = params.get('clientName') || 'N/A';
    const clientEmail = params.get('clientEmail') || 'N/A';
    const clientPhone = params.get('clientPhone') || 'N/A';
    const totalAmount = parseInt(params.get('totalAmount') || '6545');
    const advanceAmount = parseInt(params.get('advanceAmount') || '1964');
    const remainingAmount = parseInt(params.get('remainingAmount') || '4581');
    const km = params.get('km') || '120';

    const estimate = {
        baseFare: 4500,
        distance: 1200,
        toll: 300,
        platformFee: 250,
        gst: 295,
        total: totalAmount,
        advance: advanceAmount,
        remaining: remainingAmount
    };

    const bookingRef = `VED-${Date.now().toString().slice(-8)}`;

    const handleConfirm = async () => {
        setLoading(true);
        setIsSavingToDb(true);

        const newBooking = {
            id: bookingRef,
            route: `${pickup} → ${drop}`,
            date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
            status: 'Advance Payment Pending Admin Approval',
            amount: `₹ ${estimate.total.toLocaleString()}`,
            total_amount: estimate.total,
            advance_amount: estimate.advance,
            remaining_amount: estimate.remaining,
            advance_paid: true,
            remaining_paid: false,
            payment_status: 'Advance Payment Pending Admin Approval',
            vehicle: vehicle,
            distance_km: km,
            type: material,
            client_name: clientName,
            client_phone: clientPhone,
            payment_id: `PAY-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
            payment_ref: 'Razorpay Gateway Reference',
            payment_screenshot: `https://api.dicebear.com/7.x/initials/svg?seed=PAYMENT&backgroundColor=059669&fontFamily=Arial&fontSize=40&bold=true`,
            created_at: new Date().toISOString()
        };

        // 1. Save to Supabase (if configured)
        try {
            // Save Booking
            const { error: bookingError } = await supabase.from('bookings').insert([newBooking]);
            if (bookingError) console.warn('Supabase Booking Error:', bookingError.message);
            else console.log('✅ Booking synced to Supabase');

            // Save/Update User Profile
            const { error: userError } = await supabase.from('users').upsert([
                {
                    full_name: clientName,
                    email: clientEmail,
                    phone: clientPhone,
                    role: 'client',
                    is_verified: true
                }
            ], { onConflict: 'email' });

            if (userError) console.warn('Supabase User Sync Error:', userError.message);
            else console.log('✅ User Profile synced to Supabase');

        } catch (dbErr) {
            console.warn('Supabase connection or schema issue:', dbErr);
        }

        // 2. Save to localStorage (Fallback/Local view)
        try {
            const userProfile = {
                name: clientName,
                email: clientEmail,
                phone: clientPhone,
                role: 'client'
            };

            const existing = localStorage.getItem('vedanco_bookings');
            const existingBookings = existing ? JSON.parse(existing) : [];

            localStorage.setItem('vedanco_bookings', JSON.stringify([newBooking, ...existingBookings]));
            localStorage.setItem('current_user', clientName);
            localStorage.setItem('vedanco_user_profile', JSON.stringify(userProfile));
        } catch (e) {
            console.error('Error saving to localStorage:', e);
        }

        await new Promise((r) => setTimeout(r, 1000));
        setIsSavingToDb(false);
        setLoading(false);
        setConfirmed(true);
    };

    if (confirmed) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#0A192F] to-[#1E3A8A] flex flex-col items-center justify-center px-4 py-20">
                <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-lg w-full p-8 md:p-12 text-center animate-in fade-in zoom-in-95 duration-500">
                    {/* Success Icon */}
                    <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8 ring-8 ring-green-50/50">
                        <CheckCircle className="text-green-500 w-12 h-12" />
                    </div>

                    {/* Title & Subtitle */}
                    <h2 className="text-4xl font-black text-[#0A192F] mb-3 tracking-tight">Booking Confirmed!</h2>
                    <p className="text-gray-500 font-bold text-base max-w-[280px] mx-auto leading-relaxed mb-10">
                        Your shipment has been successfully booked. Our team will assign a driver shortly.
                    </p>

                    {/* Details Card */}
                    <div className="bg-white border-2 border-slate-100 rounded-3xl p-6 text-left mb-8 shadow-sm">
                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-sm">
                                <span className="font-bold text-slate-400">Booking Reference</span>
                                <span className="font-black text-[#1E3A8A]">{bookingRef}</span>
                            </div>
                            <div className="flex justify-between items-start text-sm">
                                <span className="font-bold text-slate-400">Route</span>
                                <span className="font-black text-[#0A192F] text-right truncate pl-4 lowercase">{pickup} → {drop}</span>
                            </div>

                            {/* Blue Highlighted Box */}
                            <div className="bg-blue-50/80 rounded-2xl p-5 flex justify-between items-center border border-blue-100">
                                <span className="text-[11px] font-black text-blue-700 uppercase tracking-widest">Advance Paid</span>
                                <span className="text-2xl font-black text-[#1E3A8A]">₹ {estimate.advance.toLocaleString()}</span>
                            </div>

                            <div className="pt-2 border-t border-dashed border-slate-200">
                                <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-wider">
                                    <span>Remaining Amount (70%)</span>
                                    <span>₹ {estimate.remaining.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="flex justify-between items-center text-sm pt-2">
                                <span className="font-bold text-slate-400">Payment Method</span>
                                <span className="font-black text-[#0A192F]">Vedanco Escrow</span>
                            </div>
                        </div>
                    </div>

                    {/* Status Alert */}
                    <div className="bg-amber-50 border-2 border-amber-100/50 rounded-2xl p-4 flex items-start gap-3 mb-10 text-left">
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm">
                            <Clock size={16} className="text-amber-600" />
                        </div>
                        <p className="text-xs font-bold text-amber-800 leading-normal">
                            Estimated driver allocation within <span className="text-amber-900 font-black">30 minutes</span>. You'll receive an SMS with driver details.
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => router.push('/')}
                            className="py-4 rounded-2xl border-2 border-slate-200 text-[#0A192F] font-black hover:bg-slate-50 transition-all text-sm"
                        >
                            Back to Home
                        </button>
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="py-4 rounded-2xl bg-[#1E3A8A] text-white font-black hover:bg-[#0A192F] shadow-lg shadow-blue-900/10 transition-all text-sm"
                        >
                            View {clientName}'s Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Navbar />

            <div className="max-w-6xl mx-auto px-4 py-12 md:py-20">
                <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-500 hover:text-[#1E3A8A] mb-8 transition-colors group">
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span className="font-bold">Modify Booking</span>
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Left - Booking Summary */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                            <div className="bg-gradient-to-r from-[#0A192F] to-[#1E3A8A] p-8 text-white">
                                <h1 className="text-2xl font-black">Confirm Your Booking</h1>
                                <p className="text-blue-100 text-sm mt-1 opacity-80">Secure Escrow Protection Enabled</p>
                            </div>

                            <div className="p-8 space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-[#1E3A8A] shrink-0">
                                                <MapPin size={22} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Pickup From</p>
                                                <p className="font-bold text-gray-900 leading-tight">{pickup}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-600 shrink-0">
                                                <MapPin size={22} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Delivering To</p>
                                                <p className="font-bold text-gray-900 leading-tight">{drop}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
                                                <Truck size={22} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Vehicle Selection</p>
                                                <p className="font-bold text-gray-900 leading-tight">{vehicle}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600 shrink-0">
                                                <Package size={22} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Load Details</p>
                                                <p className="font-bold text-gray-900 leading-tight">{material} • {weight}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-8 border-t border-gray-100">
                                    <h3 className="font-black text-[#0A192F] mb-6 flex items-center gap-2">
                                        <CreditCard size={20} className="text-blue-500" />
                                        Select Payment Method
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <button
                                            onClick={() => setPaymentMethod('escrow')}
                                            className={`p-6 rounded-2xl border-2 text-left transition-all ${paymentMethod === 'escrow' ? 'border-[#1E3A8A] bg-blue-50' : 'border-gray-100 bg-white hover:border-blue-100'}`}
                                        >
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-blue-600">
                                                    <ShieldCheck size={28} />
                                                </div>
                                                {paymentMethod === 'escrow' && <div className="bg-[#1E3A8A] h-6 w-6 rounded-full flex items-center justify-center text-white"><CheckCircle size={14} /></div>}
                                            </div>
                                            <h4 className="font-black text-[#0A192F]">Escrow Security</h4>
                                            <p className="text-[10px] font-bold text-gray-500 uppercase mt-1">Recommended for Safety</p>
                                            <p className="text-xs text-gray-400 mt-2">Release 30% only after successful pickup. 70% on delivery.</p>
                                        </button>

                                        <button
                                            onClick={() => setPaymentMethod('upi')}
                                            className={`p-6 rounded-2xl border-2 text-left transition-all ${paymentMethod === 'upi' ? 'border-[#1E3A8A] bg-blue-50' : 'border-gray-100 bg-white hover:border-blue-100'}`}
                                        >
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-[#1E3A8A]">
                                                    <Wallet size={28} />
                                                </div>
                                                {paymentMethod === 'upi' && <div className="bg-[#1E3A8A] h-6 w-6 rounded-full flex items-center justify-center text-white"><CheckCircle size={14} /></div>}
                                            </div>
                                            <h4 className="font-black text-[#0A192F]">Instant UPI Pay</h4>
                                            <p className="text-[10px] font-bold text-gray-500 uppercase mt-1">GPay, PhonePe, Paytm</p>
                                            <p className="text-xs text-gray-400 mt-2">Pay the 30% advance instantly via any UPI application.</p>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right - Final Breakdown */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100 sticky top-24">
                            <h3 className="font-black text-[#0A192F] mb-6 flex items-center gap-2">
                                <FileText size={20} className="text-blue-500" />
                                Fare Summary
                            </h3>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center text-gray-600">
                                    <span className="text-sm font-bold">Base Transport Rate</span>
                                    <span className="font-bold text-gray-900">₹ {estimate.baseFare.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-gray-600">
                                    <span className="text-sm font-bold">Distance Charges</span>
                                    <span className="font-bold text-gray-900">₹ {estimate.distance.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-gray-600">
                                    <span className="text-sm font-bold">Tolls & Parking</span>
                                    <span className="font-bold text-gray-900">₹ {estimate.toll.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-gray-600">
                                    <span className="text-sm font-bold">Platform Tech Fee</span>
                                    <span className="font-bold text-gray-900">₹ {estimate.platformFee.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-gray-600 border-b border-gray-100 pb-4">
                                    <span className="text-sm font-bold">Tax (GST 18%)</span>
                                    <span className="font-bold text-gray-900">₹ {estimate.gst.toLocaleString()}</span>
                                </div>

                                <div className="flex justify-between items-center py-2">
                                    <span className="text-lg font-black text-[#0A192F]">Total Final Fare</span>
                                    <span className="text-2xl font-black text-[#1E3A8A]">₹ {estimate.total.toLocaleString()}</span>
                                </div>

                                <div className="bg-blue-50 p-6 rounded-2xl space-y-3 mt-6 border border-blue-100/50">
                                    <div className="flex justify-between items-center">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">30% Advance</span>
                                            <span className="text-xs font-bold text-blue-500">To be paid now</span>
                                        </div>
                                        <span className="text-xl font-black text-[#1E3A8A]">₹ {estimate.advance.toLocaleString()}</span>
                                    </div>
                                    <div className="h-px bg-blue-100 w-full" />
                                    <div className="flex justify-between items-center">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">70% Balance</span>
                                            <span className="text-xs font-bold text-gray-400">On Delivery</span>
                                        </div>
                                        <span className="text-sm font-black text-gray-600">₹ {estimate.remaining.toLocaleString()}</span>
                                    </div>
                                </div>

                                <button
                                    onClick={handleConfirm}
                                    disabled={loading}
                                    className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0A192F] font-black py-5 rounded-2xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1 flex items-center justify-center gap-3 text-lg mt-8"
                                >
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-3 border-[#0A192F] border-t-transparent rounded-full animate-spin" />
                                            SECURE PAYING...
                                        </>
                                    ) : (
                                        <>
                                            CONFIRM & PAY ADVANCE <ChevronRight size={20} />
                                        </>
                                    )}
                                </button>

                                <div className="flex items-center justify-center gap-2 mt-4 text-gray-400">
                                    <ShieldCheck size={16} />
                                    <span className="text-[9px] font-black uppercase tracking-[0.1em]">Bank Grade Data Encryption</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function BookingConfirm() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-blue-600 font-bold animate-pulse">Initializing Secure Gateway...</p>
                </div>
            </div>
        }>
            <BookingConfirmContent />
        </Suspense>
    );
}
