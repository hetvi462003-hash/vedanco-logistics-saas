'use client';
import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { 
    Truck, 
    MapPin, 
    PhoneCall, 
    ShieldCheck, 
    CheckCircle2, 
    Clock, 
    ArrowLeft, 
    Package, 
    Navigation,
    Calendar,
    Users,
    Activity,
    Satellite,
    Zap,
    AlertCircle,
    Info
} from 'lucide-react';

export default function ShipmentDetailPage() {
    const params = useParams();
    const id = params.id as string;
    const router = useRouter();
    const [booking, setBooking] = useState<any>(null);
    const [driverLocation, setDriverLocation] = useState<{lat: number, lng: number}>({ lat: 21.5222, lng: 70.4579 });
    const mapRef = useRef<any>(null);
    const L = useRef<any>(null);

    // Initial Data Fetch
    useEffect(() => {
        const saved = localStorage.getItem('vedanco_bookings');
        if (saved) {
            const bookings = JSON.parse(saved);
            const found = bookings.find((b: any) => b.id === id);
            if (found) {
                setBooking(found);
            } else {
                setBooking({
                    id: id,
                    route: 'Jamnagar, Gujarat → Junagadh, Gujarat',
                    date: '27 Mar 2026',
                    status: 'IN_TRANSIT',
                    amount: '₹ 16,664',
                    driver: 'Ranjeet Singh',
                    driverPhone: '7410852095',
                    vehicle: 'EICHER 19FT • Ceramic / Hardware',
                    vehicleNumber: 'GJ 01 XX 0123',
                    transporter: 'Vedanco',
                    km: 450,
                    type: 'Ceramic / Hardware'
                });
            }
        }
    }, [id]);

    // Leaflet Map Initialization (CDN and Setup)
    useEffect(() => {
        if (!booking) return;

        const loadLeaflet = () => {
            if ((window as any).L) {
                initMap((window as any).L);
                return;
            }

            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
            document.head.appendChild(link);

            const script = document.createElement('script');
            script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
            script.onload = () => initMap((window as any).L);
            document.body.appendChild(script);
        };

        const initMap = (Leaflet: any) => {
            L.current = Leaflet;
            if (mapRef.current) {
                const map = Leaflet.map(mapRef.current, {
                    zoomControl: false,
                    attributionControl: false
                }).setView([driverLocation.lat, driverLocation.lng], 12);
                
                Leaflet.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
                    maxZoom: 20
                }).addTo(map);

                // Custom Icons
                const truckIcon = Leaflet.divIcon({
                    className: 'custom-truck-icon',
                    html: `<div class="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-2xl ring-4 ring-blue-500/20 animate-pulse"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-5l-4-4h-3v10a1 1 0 0 0 1 1Z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg></div>`,
                    iconSize: [40, 40],
                    iconAnchor: [20, 20]
                });

                const marker = Leaflet.marker([driverLocation.lat, driverLocation.lng], { icon: truckIcon }).addTo(map);

                // Polling for Location
                const intervalId = setInterval(async () => {
                    try {
                        const res = await fetch(`http://localhost:5001/api/tracking/${booking.id}`);
                        const data = await res.json();
                        if (data.latitude && data.longitude) {
                            const newPos = [data.latitude, data.longitude];
                            marker.setLatLng(newPos);
                            map.panTo(newPos);
                            setDriverLocation({ lat: data.latitude, lng: data.longitude });
                        }
                    } catch (err) {}
                }, 5000);

                return () => {
                    clearInterval(intervalId);
                    map.remove();
                };
            }
        };

        loadLeaflet();
    }, [booking]);

    if (!booking) return (
        <div className="min-h-screen bg-[#0A192F] flex items-center justify-center">
            <div className="flex flex-col items-center">
                <Satellite className="text-blue-400 animate-spin-slow" size={64} />
                <p className="mt-8 font-black text-blue-300 uppercase tracking-[0.5em] animate-pulse">Establishing Signal...</p>
            </div>
        </div>
    );

    const avgSpeed = 45;
    const etaHours = Math.round((booking.km || 450) / avgSpeed);

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Navbar />
            
            <main className="pt-24 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
                {/* Header Navigation */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                    <div className="flex items-center gap-6">
                        <button 
                            onClick={() => router.back()}
                            className="w-14 h-14 bg-white rounded-3xl shadow-xl flex items-center justify-center text-[#1E3A8A] border border-gray-100 hover:bg-[#1E3A8A] hover:text-white transition-all transform hover:scale-110 active:scale-95"
                        >
                            <ArrowLeft size={24} />
                        </button>
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-4 py-1.5 rounded-xl uppercase tracking-widest ring-1 ring-blue-100">Live Mission</span>
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest font-mono">ID: {booking.id}</span>
                            </div>
                            <h1 className="text-3xl font-black text-[#0A192F] tracking-tighter uppercase italic">{booking.route}</h1>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
                    {/* Mission Tower: The Map & Logistics HUD */}
                    <div className="lg:col-span-3 space-y-8">
                        <div className="bg-white rounded-[4rem] border border-gray-100 shadow-2xl overflow-hidden relative group h-[600px] ring-1 ring-gray-100">
                            {/* HUD Overlays */}
                            <div className="absolute top-8 left-8 right-8 flex justify-between items-start z-[1000] pointer-events-none">
                                <div className="bg-white/90 backdrop-blur-2xl p-6 rounded-[2.5rem] shadow-2xl border border-white/50 flex items-center gap-4 pointer-events-auto">
                                    <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                                        <Activity className="text-white animate-pulse" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest leading-none mb-1">Satellite Lock Status</p>
                                        <p className="text-sm font-black text-[#0A192F] uppercase">System Synchronized</p>
                                    </div>
                                </div>
                                
                                <div className="bg-[#0A192F]/95 backdrop-blur-2xl px-8 py-5 rounded-[2.5rem] shadow-2xl border border-white/10 text-right pointer-events-auto">
                                    <p className="text-[10px] font-black text-blue-300 uppercase tracking-[0.2em] mb-1">Locking Coordinates</p>
                                    <p className="text-xs font-mono font-bold text-white tracking-widest">
                                        {driverLocation.lat.toFixed(5)}N , {driverLocation.lng.toFixed(5)}E
                                    </p>
                                </div>
                            </div>

                            {/* Leaflet Container (Z-INDEX 0) */}
                            <div ref={mapRef} className="w-full h-full z-0 bg-slate-50"></div>

                            {/* Metrics HUD Bottom Left */}
                            <div className="absolute bottom-10 left-10 z-[1000] pointer-events-none">
                                <div className="bg-white/95 backdrop-blur-2xl p-8 rounded-[3.5rem] shadow-2xl border border-white/50 flex flex-col gap-6 pointer-events-auto min-w-[340px]">
                                    <div className="flex items-center justify-between">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] font-mono">Mission Progress</p>
                                        <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 rounded-full border border-blue-100">
                                            <Navigation size={10} className="text-blue-600 fill-blue-600 animate-pulse" />
                                            <p className="text-[10px] font-black text-blue-600 uppercase">Tracked</p>
                                        </div>
                                    </div>
                                    <div className="flex items-end justify-between">
                                        <h2 className="text-5xl font-black text-[#0A192F] italic tracking-tighter leading-none">{etaHours}H <span className="text-sm font-black not-italic text-slate-300 uppercase tracking-[0.3em] ml-2">ETA</span></h2>
                                        <p className="text-sm font-black text-blue-500 uppercase tracking-tighter mb-1 select-none">3:30 PM Exp.</p>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
                                            <div className="h-full bg-gradient-to-r from-[#1E3A8A] to-blue-500 w-[65%] rounded-full shadow-lg transition-all duration-1000"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Metrics HUD Bottom Right */}
                            <div className="absolute bottom-10 right-10 z-[1000] pointer-events-none">
                                <div className="bg-white/95 backdrop-blur-xl p-5 rounded-[2rem] shadow-2xl border border-white/50 pointer-events-auto flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white">
                                        <Zap size={24} className="fill-white" />
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Average Relay</p>
                                        <p className="text-lg font-black text-[#0A192F] italic tracking-tight uppercase">45 km/h</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Specs Grid */}
                        <div className="grid grid-cols-3 gap-8">
                            {[
                                { label: 'Cargo Payload', value: booking.type, icon: <Package className="text-blue-600" /> },
                                { label: 'Route Sweep', value: `${booking.km || 450} KM Path`, icon: <Navigation className="text-amber-600" /> },
                                { label: 'Dispatch Stamp', value: booking.date, icon: <Calendar className="text-purple-600" /> }
                            ].map((spec, i) => (
                                <div key={i} className="bg-white p-8 rounded-[3.5rem] border border-gray-100 shadow-xl flex flex-col gap-4 group hover:shadow-2xl transition-all duration-500 hover:translate-y-[-5px]">
                                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-[#0A192F] group-hover:text-white transition-all">
                                        {spec.icon}
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">{spec.label}</p>
                                        <p className="text-base font-black text-[#0A192F] uppercase tracking-tighter italic leading-none">{spec.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Operational Guardrails: Driver & Timeline */}
                    <div className="space-y-8 animate-in slide-in-from-right duration-700">
                        {/* Pilot Identity Hub */}
                        <div className="bg-[#0A192F] rounded-[4rem] p-10 text-white shadow-2xl relative overflow-hidden group border border-white/5">
                            <div className="absolute -top-10 -right-10 w-48 h-48 bg-blue-600/20 blur-[80px]"></div>
                            
                            <div className="flex items-center gap-6 mb-10 relative">
                                <div className="w-18 h-18 bg-white/10 rounded-3xl flex items-center justify-center border border-white/10 group-hover:scale-110 transition-all duration-700">
                                    <Users className="text-blue-400" size={32} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em] mb-2 italic">Pilot Profile</p>
                                    <h4 className="text-2xl font-black italic tracking-tighter uppercase leading-none">{booking.driver || 'Ranjeet Singh'}</h4>
                                </div>
                            </div>

                            <div className="space-y-4 relative">
                                {[
                                    { label: 'Signal Vector', val: booking.driverPhone, icon: <PhoneCall size={14} className="text-green-400" /> },
                                    { label: 'Operational Rig', val: booking.vehicleNumber, icon: <Truck size={14} className="text-blue-400" /> },
                                    { label: 'Agency Hub', val: booking.transporter, icon: <ShieldCheck size={14} className="text-indigo-400" /> }
                                ].map((row, i) => (
                                    <div key={i} className="bg-white/5 p-5 rounded-[2rem] border border-white/5 flex flex-col gap-2 group-hover:bg-white/10 transition-all">
                                        <div className="flex justify-between items-center text-[9px] font-black text-blue-300 uppercase tracking-widest">
                                            <span>{row.label}</span>
                                            {row.icon}
                                        </div>
                                        <span className="text-sm font-black tracking-tight uppercase">{row.val}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-10 grid grid-cols-1 gap-4">
                                <button className="bg-white text-[#0A192F] font-black py-5 rounded-[2rem] hover:bg-white/90 transition-all text-xs uppercase tracking-widest shadow-2xl shadow-blue-500/10" onClick={() => window.location.href = `tel:${booking.driverPhone}`}>
                                    Establish Link
                                </button>
                            </div>
                        </div>

                        {/* Operational Milestones */}
                        <div className="bg-white rounded-[4rem] p-10 border border-gray-100 shadow-xl space-y-10">
                            <h3 className="text-[10px] font-black text-[#0A192F] uppercase tracking-[0.4em] flex items-center gap-4">
                                <div className="w-3 h-3 bg-blue-600 rounded-full animate-pulse shadow-[0_0_15px_#2563eb]"></div> Active Relay
                            </h3>
                            
                            <div className="space-y-12 relative pl-2">
                                <div className="absolute left-[20px] top-6 bottom-6 w-[2px] border-l-2 border-dashed border-slate-100"></div>
                                {[
                                    { label: 'Driver Assigned', status: ['DRIVER_ASSIGNED', 'IN_TRANSIT', 'AT_PICKUP', 'DELIVERED', 'VERIFIED', 'COMPLETED'] },
                                    { label: 'In Transit Status', status: ['IN_TRANSIT', 'AT_PICKUP', 'DELIVERED', 'VERIFIED', 'COMPLETED'] },
                                    { label: 'Material Picked Up', status: ['AT_PICKUP', 'DELIVERED', 'VERIFIED', 'COMPLETED'] },
                                    { label: 'Shipment Delivered', status: ['DELIVERED', 'VERIFIED', 'COMPLETED'] }
                                ].map((step, idx) => (
                                    <div key={idx} className="flex gap-8 items-center relative z-10">
                                        <div className={`w-10 h-10 rounded-2xl border-2 flex items-center justify-center transition-all duration-700 shrink-0 ${step.status.includes(booking?.status) ? 'bg-[#0A192F] border-[#0A192F] text-white shadow-2xl' : 'bg-white border-slate-100 text-slate-200'}`}>
                                            <CheckCircle2 size={16} strokeWidth={3} />
                                        </div>
                                        <div>
                                            <p className={`text-xs font-black uppercase tracking-widest leading-none mb-1.5 transition-all duration-500 ${step.status.includes(booking?.status) ? 'text-[#0A192F]' : 'text-slate-300'}`}>{step.label}</p>
                                            <span className={`text-[9px] font-black uppercase tracking-widest ${step.status.includes(booking?.status) ? 'text-green-500' : 'text-slate-300'}`}>
                                                {step.status.includes(booking?.status) ? 'Validated' : 'Awaiting'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <style jsx global>{`
                @keyframes spin-slow {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .animate-spin-slow {
                    animation: spin-slow 8s linear infinite;
                }
                .leaflet-container {
                    background-color: #F1F5F9 !important;
                }
                .custom-truck-icon {
                    background: none !important;
                    border: none !important;
                }
            `}</style>
        </div>
    );
}
