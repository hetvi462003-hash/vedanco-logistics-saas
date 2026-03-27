'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import {
    LayoutDashboard,
    Package,
    Truck,
    History as HistoryIcon,
    Settings as SettingsIcon,
    PlusCircle,
    Search,
    Bell,
    MoreVertical,
    ArrowUpRight,
    Lock,
    LogOut,
    Edit2,
    Camera,
    Check,
    Navigation,
    X,
    Wallet,
    FileText,
    Download,
    Users,
    PhoneCall,
    Zap,
    TrendingUp,
    BarChart3,
    Filter,
    ChevronDown,
    MapPin,
    ArrowRight,
    Star,
    ChevronRight,
    CheckCircle2,
    ShieldCheck,
    Calendar,
    ArrowDown,
    CreditCard,
    User,
    Clock,
    AlertCircle
} from 'lucide-react';
import { useRef } from 'react';
import { generateInvoicePDF, calculateInvoiceValues, createInvoiceRecord } from '@/lib/invoiceUtils';

export default function ClientDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('overview');
    const [trackingId, setTrackingId] = useState('');
    const [isTracking, setIsTracking] = useState(false);
    const [driverLocation, setDriverLocation] = useState<{ lat: number, lng: number } | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [activeBooking, setActiveBooking] = useState<any>(null);
    const [isInsuranceModalOpen, setIsInsuranceModalOpen] = useState(false);
    const [insuranceStatus, setInsuranceStatus] = useState<'none' | 'applied'>('none');
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterDate, setFilterDate] = useState('all');
    const [priceRange, setPriceRange] = useState(50000);
    const [userBookings, setUserBookings] = useState<any[]>([]);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [notifications, setNotifications] = useState([
        { id: 1, title: 'Smart Alert: Near Hub 🚚', message: 'Your shipment VED-781522 is only 15km away from the Ahmedabad Delivery Hub.', time: '2h ago', read: false, type: 'smart' },
        { id: 2, title: 'Delay Advisory', message: 'Heavy traffic detected on NH-48. Driver Rahul Sharma is delayed by 25 minutes.', time: '5h ago', read: false, type: 'smart' },
        { id: 3, title: 'Shipment Delivered', message: 'VED-781522 has been successfully delivered and LR verified.', time: '2h ago', read: true, type: 'success' },
    ]);

    const markAllAsRead = () => {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    const hasUnread = notifications.some(n => !n.read);

    const defaultBookings = [
        {
            id: 'VED-782910', route: 'Mumbai → Delhi', date: '27 Feb 2026', status: 'Booking Confirmed', amount: '₹ 6,545', vehicle: 'Trailer / 40ft', type: 'Industrial Goods',
            advance_paid: true, remaining_paid: false, payment_status: 'partial', total_amount: 6545, advance_amount: 1964, remaining_amount: 4581,
            advance_transaction_id: 'TXN_ADV_99120', advance_paid_at: '2026-02-27 10:30 AM', remaining_transaction_id: null, remaining_paid_at: null
        },
        {
            id: 'VED-781522', route: 'Pune → Ahmedabad', date: '24 Feb 2026', status: 'Delivered', amount: '₹ 4,300', vehicle: 'Container / 20ft', type: 'Electronics',
            advance_paid: true, remaining_paid: true, payment_status: 'completed', total_amount: 4300, advance_amount: 1290, remaining_amount: 3010,
            advance_transaction_id: 'TXN_ADV_88121', advance_paid_at: '2026-02-24 09:15 AM', remaining_transaction_id: 'TXN_REM_88500', remaining_paid_at: '2026-02-28 04:22 PM'
        },
        {
            id: 'VED-780911', route: 'Bangalore → Chennai', date: '20 Feb 2026', status: 'In Transit', amount: '₹ 8,100', vehicle: 'Open / 14ft', type: 'FMCG',
            advance_paid: true, remaining_paid: false, payment_status: 'partial', total_amount: 8100, advance_amount: 2430, remaining_amount: 5670,
            advance_transaction_id: 'TXN_ADV_77102', advance_paid_at: '2026-02-20 11:45 AM', remaining_transaction_id: null, remaining_paid_at: null
        },
    ];

    const bookings = userBookings.length > 0 ? userBookings : defaultBookings;

    const filteredBookings = bookings.filter(b => {
        const matchesSearch = b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            b.route.toLowerCase().includes(searchQuery.toLowerCase()) ||
            b.type.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesStatus = filterStatus === 'all' || b.status.toLowerCase().replace(/ /g, '_') === filterStatus;
        
        const amountNum = parseInt((b.amount || "0").replace(/[^0-9]/g, ''));
        const matchesPrice = amountNum <= priceRange;

        return matchesSearch && matchesStatus && matchesPrice;
    });

    const handleHeaderSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchQuery) return;
        setActiveTab('bookings');
    };

    const handleCallAgent = () => {
        window.location.href = 'tel:+919876543210';
    };

    const handleGetInsurance = () => {
        setIsInsuranceModalOpen(true);
    };

    const confirmInsurance = () => {
        setInsuranceStatus('applied');
        setIsInsuranceModalOpen(false);
        // Alert for feedback
        alert("Insurance request submitted successfully! Our partner will contact you shortly.");
    };

    const handleTrack = () => {
        if (!trackingId) return;
        setIsSearching(true);
        setTimeout(() => {
            const found = bookings.find(b => b.id.toLowerCase() === trackingId.toLowerCase());
            const finalBooking = found || bookings[0];

            // Add distance if not present
            if (finalBooking && !finalBooking.km) {
                const combined = (finalBooking.route || "").split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
                finalBooking.km = (combined % 800) + 150;
            }

            setActiveBooking(finalBooking);
            setIsTracking(true);
            setIsSearching(false);
        }, 1500);
    };

    const [userProfile, setUserProfile] = useState<any>({
        name: 'Mahesh Kumar',
        email: 'mahesh@logistics.com',
        phone: '9876543210',
        role: 'client',
        avatar: null
    });
    const [isEditing, setIsEditing] = useState(false);
    const [tempProfile, setTempProfile] = useState<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const saved = localStorage.getItem('vedanco_bookings');
        const user = localStorage.getItem('current_user');
        const profile = localStorage.getItem('vedanco_user_profile');
        if (saved) {
            setUserBookings(JSON.parse(saved));
        }
        if (profile) {
            setUserProfile(JSON.parse(profile));
        } else if (user) {
            setUserProfile((prev: any) => ({ ...prev, name: user }));
        }
    }, []);

    // 🟢 Real-time Tracker Polling
    useEffect(() => {
        let intervalId: any;
        if (isTracking && activeBooking?.id) {
            const fetchLocation = async () => {
                try {
                    const res = await fetch(`http://localhost:5001/api/tracking/${activeBooking.id}`);
                    const data = await res.json();
                    if (data.latitude && data.longitude) {
                        setDriverLocation({ lat: data.latitude, lng: data.longitude });
                    }
                } catch (err) {
                    // Fail silently
                }
            };
            fetchLocation();
            intervalId = setInterval(fetchLocation, 5000);
        }
        return () => clearInterval(intervalId);
    }, [isTracking, activeBooking?.id]);

    const getInitials = (name: string) => {
        if (!name) return '??';
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const updated = { ...userProfile, avatar: reader.result };
                setUserProfile(updated);
                localStorage.setItem('vedanco_user_profile', JSON.stringify(updated));
            };
            reader.readAsDataURL(file);
        }
    };

    const toggleEdit = () => {
        if (isEditing) {
            // Save
            setUserProfile(tempProfile);
            localStorage.setItem('vedanco_user_profile', JSON.stringify(tempProfile));
            localStorage.setItem('current_user', tempProfile.name);
            setIsEditing(false);
        } else {
            // Enter edit mode
            setTempProfile(userProfile);
            setIsEditing(true);
        }
    };

    const handleDownloadInvoice = (booking: any) => {
        const freight = parseFloat(booking.amount?.toString().replace(/[^\d.]/g, '') || '0');
        const { gst, platform_fee, total } = calculateInvoiceValues(freight) as any;
        
        generateInvoicePDF({
            trip_id: booking.id,
            client_name: userProfile.name,
            client_email: userProfile.email,
            pickup_location: booking.route.split('→')[0].trim(),
            drop_location: booking.route.split('→')[1].trim(),
            truck_type: booking.vehicle,
            distance_km: booking.km || 450,
            freight_amount: freight,
            gst_amount: gst,
            platform_fee: platform_fee,
            total_amount: total,
            payment_status: booking.remaining_paid ? 'Paid' : 'Unpaid',
            delivery_date: booking.date,
            transporter_id: booking.transporter_id || 'N/A',
            client_id: userProfile.email
        });
    };

    // Calculate dynamic stats
    const totalShipments = bookings.length;
    const activeTrips = bookings.filter(b => b.status === 'In Transit' || b.status === 'Booking Confirmed' || b.status === 'Advance Confirmed').length;
    const totalSpent = bookings.reduce((acc, b) => {
        const amountValue = b.amount ? parseInt(b.amount.replace(/[^0-9]/g, '')) : 0;
        return acc + (isNaN(amountValue) ? 0 : amountValue);
    }, 0);

    const stats = [
        { label: 'Total Shipments', value: totalShipments.toString().padStart(2, '0'), icon: <Package className="text-blue-600" />, change: '+5%', color: 'bg-blue-50' },
        { label: 'Active Trips', value: activeTrips.toString().padStart(2, '0'), icon: <Truck className="text-amber-600" />, change: 'In progress', color: 'bg-amber-50' },
        { label: 'Total Spent', value: `₹${(totalSpent / 1000).toFixed(1)}K`, icon: <TrendingUp className="text-green-600" />, change: '+12%', color: 'bg-green-50' },
        { label: 'Pending Docs', value: '02', icon: <Clock className="text-red-600" />, change: 'Action needed', color: 'bg-red-50' }
    ];

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'DRIVER_ASSIGNED': return 'bg-slate-100 text-slate-600 border-slate-200';
            case 'On The Way':
            case 'IN_TRANSIT': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'AT_PICKUP':
            case 'Picked Up': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'Shipment In Transit': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'Delivered':
            case 'VERIFIED':
            case 'COMPLETED': return 'bg-green-100 text-green-700 border-green-200';
            case 'Booking Confirmed': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'Advance Confirmed': return 'bg-green-100 text-green-700 border-green-200';
            case 'Advance Payment Pending Admin Approval': return 'bg-amber-50 text-amber-600 border-amber-100 animate-pulse';
            case 'Payment Rejected': return 'bg-red-100 text-red-700 border-red-200';
            case 'Delivered (Awaiting Final Payment)': return 'bg-red-50 text-red-700 border-red-200 animate-pulse';
            default: return 'bg-gray-50 text-gray-400 border-gray-100';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'DRIVER_ASSIGNED': return <ShieldCheck size={14} className="mr-1" />;
            case 'On The Way':
            case 'IN_TRANSIT': return <Navigation size={14} className="mr-1" />;
            case 'AT_PICKUP':
            case 'Picked Up': return <Package size={14} className="mr-1" />;
            case 'Shipment In Transit': return <Truck size={14} className="mr-1" />;
            case 'Delivered':
            case 'VERIFIED':
            case 'COMPLETED': return <CheckCircle2 size={14} className="mr-1" />;
            case 'Booking Confirmed': return <Clock size={14} className="mr-1" />;
            case 'Advance Confirmed': return <CheckCircle2 size={14} className="mr-1" />;
            case 'Advance Payment Pending Admin Approval': return <ShieldCheck size={14} className="mr-1" />;
            case 'Payment Rejected': return <AlertCircle size={14} className="mr-1" />;
            default: return <AlertCircle size={14} className="mr-1" />;
        }
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'overview':
                return (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {stats.map((stat, i) => (
                                <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between group hover:shadow-xl hover:border-blue-100 transition-all duration-300">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
                                        <h3 className="text-2xl font-extrabold text-[#0A192F]">{stat.value}</h3>
                                        <p className="text-xs font-bold mt-2 flex items-center">
                                            <span className={stat.change.includes('+') ? 'text-green-500' : 'text-amber-500'}>
                                                {stat.change}
                                            </span>
                                            <span className="text-gray-400 ml-1 font-normal text-[10px]">vs last month</span>
                                        </p>
                                    </div>
                                    <div className={`${stat.color} p-4 rounded-2xl group-hover:scale-110 transition-transform duration-300`}>
                                        {stat.icon}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-8">
                                {/* Analytics Visualization */}
                                <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 p-8 overflow-hidden relative">
                                    <div className="absolute top-0 right-0 w-96 h-96 bg-blue-50/20 blur-3xl -mr-48 -mt-48"></div>
                                    <div className="flex items-center justify-between mb-10 relative z-10">
                                        <div>
                                            <h2 className="text-xl font-black text-[#0A192F] uppercase tracking-tighter italic">Operational Intelligence</h2>
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Monthly Logistics Expenditure</p>
                                        </div>
                                        <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100">
                                            <button className="px-4 py-1.5 bg-white shadow-sm rounded-lg text-[10px] font-black text-[#1E3A8A] uppercase tracking-widest">Analytics</button>
                                            <button className="px-4 py-1.5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Logs</button>
                                        </div>
                                    </div>
                                    
                                    <div className="h-64 flex items-end justify-between gap-4 relative z-10 px-4">
                                        {[45, 60, 40, 80, 55, 90, 70].map((h, i) => (
                                            <div key={i} className="flex-1 group relative">
                                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#0A192F] text-white text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">₹{h}K</div>
                                                <div 
                                                    className={`w-full rounded-t-xl transition-all duration-700 bg-gradient-to-t ${i === 5 ? 'from-blue-600 to-indigo-500 shadow-2xl shadow-blue-500/50' : 'from-slate-100 to-slate-200 group-hover:from-blue-100 group-hover:to-blue-200'}`}
                                                    style={{ height: `${h}%` }}
                                                ></div>
                                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter text-center mt-3">Day {i+1}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden relative">
                                    <div className="p-8 border-b border-gray-100 flex items-center justify-between">
                                        <h2 className="text-xl font-black text-[#0A192F] uppercase tracking-tighter italic">Recent Activity Strip</h2>
                                        <button onClick={() => setActiveTab('bookings')} className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center hover:bg-[#1E3A8A] hover:text-white transition-all"><ChevronRight size={20} /></button>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <tbody className="divide-y divide-gray-100">
                                                {bookings.slice(0, 3).map((booking, i) => (
                                                    <tr key={i} className="hover:bg-blue-50/30 transition-colors group cursor-pointer" onClick={() => { setActiveBooking(booking); setIsTracking(true); setActiveTab('tracking'); }}>
                                                        <td className="px-8 py-6">
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-white group-hover:shadow-lg transition-all">
                                                                    <Truck size={18} />
                                                                </div>
                                                                <div>
                                                                    <p className="font-black text-[#1E3A8A] text-sm uppercase tracking-tighter">{booking.id}</p>
                                                                    <p className="text-[10px] text-gray-400 font-bold uppercase">{booking.date}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <div className="flex items-center gap-3">
                                                                <p className="text-xs font-black text-[#0A192F] uppercase tracking-tighter">{booking.route.split('→')[0].trim()}</p>
                                                                <ArrowRight size={12} className="text-slate-300" />
                                                                <p className="text-xs font-black text-[#0A192F] uppercase tracking-tighter">{booking.route.split('→')[1].trim()}</p>
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusColor(booking.status)}`}>
                                                                {booking.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-8">
                                <div className="bg-[#0A192F] rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                                    <div className="absolute -top-10 -right-10 w-48 h-48 bg-blue-600/20 blur-[80px]"></div>
                                    <div className="relative z-10">
                                        <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center mb-6 border border-white/10 group-hover:scale-110 transition-transform">
                                            <ShieldCheck className="text-blue-400 w-10 h-10" />
                                        </div>
                                        <h3 className="text-2xl font-black italic tracking-tighter uppercase mb-2">Network Shield</h3>
                                        <p className="text-blue-200 text-xs font-medium mb-8 leading-relaxed">Your shipments are locked under 256-bit escrow protocols and maritime insurance.</p>
                                        <button
                                            onClick={handleGetInsurance}
                                            disabled={insuranceStatus === 'applied'}
                                            className={`w-full font-black py-5 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-2xl text-xs uppercase tracking-widest ${insuranceStatus === 'applied' ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'bg-white text-[#0A192F] hover:bg-blue-50'}`}
                                        >
                                            {insuranceStatus === 'applied' ? <><CheckCircle2 size={16} /> Strategy Active</> : <>Activate Protection</>}
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-xl relative overflow-hidden group">
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 group-hover:bg-[#0A192F] group-hover:text-white transition-all">
                                            <Star size={24} fill="currentColor" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1.5">Feedback Hub</p>
                                            <h4 className="text-xl font-black italic tracking-tighter uppercase">Rate Experience</h4>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-500 font-medium leading-relaxed mb-6">Helps us curate the best pilot network for your future logistics needs.</p>
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <button key={s} className="w-8 h-8 rounded-lg border border-slate-100 flex items-center justify-center text-slate-300 hover:border-amber-400 hover:text-amber-400 hover:bg-amber-50 transition-all">
                                                <Star size={14} />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Insurance Modal */}
                        {isInsuranceModalOpen && (
                            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                                <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                                    <div className="bg-[#0A192F] p-8 text-white relative">
                                        <button onClick={() => setIsInsuranceModalOpen(false)} className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors">
                                            <X size={24} />
                                        </button>
                                        <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center mb-4">
                                            <ShieldCheck className="text-[#FBBF24] w-10 h-10" />
                                        </div>
                                        <h3 className="text-2xl font-black mb-2">Maritime & Transit Insurance</h3>
                                        <p className="text-blue-200 text-sm">Secure your cargo against damage, theft, or natural disasters starting at just ₹499.</p>
                                    </div>
                                    <div className="p-8 space-y-6">
                                        <div className="space-y-4">
                                            {[
                                                { title: 'Standard Plan', desc: 'Covers up to ₹5L in damages', price: '₹499' },
                                                { title: 'Premium Plan', desc: 'Full invoice value coverage + 24/7 Priority claims', price: '₹1,299', popular: true }
                                            ].map((plan, i) => (
                                                <div key={i} className={`p-4 rounded-2xl border-2 cursor-pointer transition-all hover:border-[#1E3A8A] flex items-center justify-between ${plan.popular ? 'border-[#1E3A8A] bg-blue-50' : 'border-gray-100'}`}>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <p className="font-bold text-[#0A192F]">{plan.title}</p>
                                                            {plan.popular && <span className="text-[10px] font-black text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full uppercase">Best Value</span>}
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-0.5">{plan.desc}</p>
                                                    </div>
                                                    <p className="font-black text-[#1E3A8A]">{plan.price}</p>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex gap-4 pt-4 border-t border-gray-100">
                                            <button onClick={() => setIsInsuranceModalOpen(false)} className="flex-1 font-bold text-gray-500 py-3 hover:bg-gray-50 rounded-xl transition-all">Later</button>
                                            <button onClick={confirmInsurance} className="flex-[2] bg-[#FBBF24] text-[#0A192F] font-black py-4 rounded-xl hover:scale-105 transition-all shadow-lg active:scale-95">Apply Insurance</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                );
            case 'bookings':
                return (
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="p-8 border-b border-gray-100 bg-[#F8FAFC]/50 space-y-8">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div>
                                    <h2 className="text-3xl font-black text-[#0A192F] italic tracking-tighter uppercase">Manifest Ledger</h2>
                                    <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mt-1">Total {filteredBookings.length} Logged Shipments</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm hover:bg-slate-50 transition-all text-slate-600"><BarChart3 size={20} /></button>
                                    <button className="bg-[#1E3A8A] text-white font-black px-8 py-3 rounded-xl shadow-xl hover:scale-105 transition-all text-xs uppercase tracking-widest flex items-center gap-2">
                                        <PlusCircle size={18} /> Create New Trip
                                    </button>
                                </div>
                            </div>

                            {/* Advanced Search & Multi-Filter Bar */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl shadow-blue-100/20">
                                <div className="relative group">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Surveillance ID..."
                                        className="pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-xs font-black uppercase tracking-widest w-full transition-all"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                
                                <div className="relative">
                                    <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                    <select 
                                        className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none text-[10px] font-black uppercase tracking-widest border-none appearance-none cursor-pointer hover:bg-slate-100 transition-all"
                                        value={filterStatus}
                                        onChange={(e) => setFilterStatus(e.target.value)}
                                    >
                                        <option value="all">Status: Global View</option>
                                        <option value="in_transit">In Transit</option>
                                        <option value="delivered">Delivered</option>
                                        <option value="booking_confirmed">Pending</option>
                                    </select>
                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={14} />
                                </div>

                                <div className="relative flex flex-col justify-center px-4 bg-slate-50 rounded-2xl">
                                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5 flex justify-between">
                                        <span>Value Cap</span>
                                        <span>₹{(priceRange/1000).toFixed(0)}K</span>
                                    </label>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="100000" 
                                        step="5000" 
                                        className="w-full accent-[#1E3A8A] h-1.5 cursor-pointer rounded-lg appearance-none bg-slate-200"
                                        value={priceRange}
                                        onChange={(e) => setPriceRange(parseInt(e.target.value))}
                                    />
                                </div>

                                <div className="flex items-center justify-center">
                                    <button 
                                        onClick={() => { setSearchQuery(''); setFilterStatus('all'); setPriceRange(100000); }}
                                        className="text-[10px] font-black text-slate-400 uppercase hover:text-red-500 transition-colors tracking-widest flex items-center gap-2"
                                    >
                                        <X size={14} /> Reset Filters
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-[#F8FAFC]">
                                    <tr>
                                        <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Shipment Info</th>
                                        <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Route & Vehicle</th>
                                        <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Driver Info</th>
                                        <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Status</th>
                                        <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Price</th>
                                        <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredBookings.map((booking, i) => (
                                        <tr key={i} className="hover:bg-blue-50/20 transition-all group">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 font-black text-xs">ID</div>
                                                    <div>
                                                        <p 
                                                            onClick={(e) => { e.stopPropagation(); router.push(`/shipment/${booking.id}`); }}
                                                            className="font-extrabold text-[#1E3A8A] text-sm cursor-pointer hover:underline"
                                                        >
                                                            {booking.id}
                                                        </p>
                                                        <p className="text-[10px] text-gray-400 font-bold mt-0.5">{booking.date}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <p className="font-bold text-gray-800 text-sm flex items-center gap-2">
                                                    <MapPin size={12} className="text-red-400" /> {booking.route}
                                                </p>
                                                <p className="text-[10px] text-gray-400 font-bold ml-5 mt-1">{booking.vehicle} • {booking.type}</p>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 bg-blue-50 rounded-full flex items-center justify-center border border-blue-100 shadow-sm shrink-0">
                                                        <User size={16} className="text-blue-600" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-extrabold text-[#0A192F] whitespace-nowrap">{booking.driver || 'Rahul Sharma'}</p>
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); window.location.href = `tel:${booking.driverPhone || '9876543210'}`; }}
                                                            className="text-[10px] text-blue-600 font-black hover:underline flex items-center gap-1 uppercase tracking-tighter whitespace-nowrap"
                                                        >
                                                            <PhoneCall size={10} className="shrink-0" /> Call Driver
                                                        </button>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase border ${getStatusColor(booking.status)}`}>
                                                    {getStatusIcon(booking.status)}
                                                    {booking.status}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <p className="font-black text-[#0A192F] text-base">{booking.amount}</p>
                                                <div className="flex flex-col gap-0.5 mt-1">
                                                    <p className="text-[9px] text-green-500 font-black uppercase flex items-center gap-1">
                                                        <CheckCircle2 size={10} /> 30% Advance Paid
                                                    </p>
                                                    {!booking.remaining_paid && (
                                                        <p className="text-[9px] text-amber-500 font-black uppercase flex items-center gap-1">
                                                            <Clock size={10} /> 70% Due Post-Delivery
                                                        </p>
                                                    )}
                                                    {booking.remaining_paid && (
                                                        <p className="text-[9px] text-green-500 font-black uppercase flex items-center gap-1">
                                                            <CheckCircle2 size={10} /> 100% Fully Paid
                                                        </p>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                {booking.status === 'Delivered (Awaiting Final Payment)' ? (
                                                    <button
                                                        onClick={async () => {
                                                            const updated = bookings.map((b: any) =>
                                                                b.id === booking.id ? { ...b, status: 'Delivered', remaining_paid: true, payment_status: 'completed' } : b
                                                            );
                                                            setUserBookings(updated);
                                                            localStorage.setItem('vedanco_bookings', JSON.stringify(updated));

                                                            // Auto-generate invoice in Supabase
                                                            await createInvoiceRecord({ ...booking, remaining_paid: true });

                                                            alert('Final Payment Successful! Invoice Generated.');
                                                        }}
                                                        className="bg-[#1E3A8A] text-white font-black text-[10px] uppercase px-4 py-2 rounded-xl shadow-lg hover:scale-105 transition-all animate-bounce"
                                                    >
                                                        Pay Remaining (70%)
                                                    </button>
                                                ) : (
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => {
                                                                setActiveBooking(booking);
                                                                setIsTracking(true);
                                                                setActiveTab('tracking');
                                                                window.scrollTo({ top: 0, behavior: 'smooth' });
                                                            }}
                                                            className="bg-[#1E3A8A] text-white font-black text-[10px] uppercase px-5 py-2.5 rounded-xl shadow-lg shadow-blue-200 hover:bg-[#0A192F] hover:translate-y-[-2px] active:translate-y-[0px] transition-all flex items-center gap-2"
                                                        >
                                                            <Truck size={14} className="animate-pulse" /> Track Shipment
                                                        </button>
                                                        <button
                                                            onClick={() => handleDownloadInvoice(booking)}
                                                            className="p-2 hover:bg-blue-50 text-blue-600 rounded-xl transition-all group-hover:scale-110"
                                                            title="Download Invoice"
                                                        >
                                                            <Download size={20} />
                                                        </button>
                                                        <button
                                                            onClick={() => alert(`Showing full details for ${booking.id}`)}
                                                            className="p-2 hover:bg-[#FBBF24] rounded-xl transition-all group-hover:rotate-12"
                                                        >
                                                            <MoreVertical size={20} className="text-gray-400 group-hover:text-[#0A192F]" />
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredBookings.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="px-8 py-12 text-center text-gray-400 font-bold">
                                                No bookings found matching "{searchQuery}"
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div >
                );
            case 'tracking':
                return (
                    <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
                        <div className="bg-[#0A192F] rounded-[2.5rem] p-12 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 blur-3xl -mr-32 -mt-32"></div>
                            <div className="relative z-10 max-w-2xl">
                                <h2 className="text-3xl font-black mb-4">Track Your <span className="text-[#FBBF24]">Shipment</span></h2>
                                <p className="text-blue-100 mb-8 font-medium">Enter your Booking ID or LR Number to see real-time GPS location of your cargo.</p>
                                <div className="flex gap-3 bg-white/10 p-2 rounded-2xl border border-white/20">
                                    <input
                                        type="text"
                                        placeholder="Enter Booking ID (e.g. VED-782910)"
                                        className="bg-transparent flex-1 px-4 py-3 outline-none font-bold text-white placeholder-blue-300"
                                        value={trackingId}
                                        onChange={(e) => setTrackingId(e.target.value)}
                                    />
                                    <button
                                        onClick={handleTrack}
                                        disabled={isSearching}
                                        className="bg-[#FBBF24] text-[#0A192F] font-black px-8 py-3 rounded-xl hover:scale-105 transition-all shadow-lg active:scale-95 disabled:opacity-50"
                                    >
                                        {isSearching ? 'Searching...' : 'Track Now'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {isTracking ? (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in zoom-in-95 duration-500">
                                <div className="md:col-span-2 bg-white rounded-[2.5rem] border border-gray-100 shadow-xl overflow-hidden flex flex-col">
                                    <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-blue-50/30">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center">
                                                <Truck className="text-[#1E3A8A]" />
                                            </div>
                                            <div>
                                                <h3 className="font-black text-[#0A192F]">{activeBooking?.id}</h3>
                                                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">In Transit • Live Surveillance ON</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-4">
                                            <div className="text-right border-r pr-4 border-gray-100">
                                                <p className="text-[10px] font-black text-gray-400 uppercase">Total Distance</p>
                                                <p className="text-lg font-black text-[#1E3A8A] flex items-center gap-1">
                                                    <Navigation size={14} className="fill-blue-600" /> {activeBooking?.km || 450} KM
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] font-black text-gray-400 uppercase">Status</p>
                                                <p className="text-sm font-black text-green-500 uppercase flex items-center gap-2">
                                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
                                                    {activeBooking?.status}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Real Google Map Integration */}
                                    <div className="flex-1 min-h-[520px] bg-slate-100 relative overflow-hidden group">
                                        <iframe
                                            width="100%"
                                            height="100%"
                                            style={{ border: 0 }}
                                            loading="lazy"
                                            allowFullScreen
                                            referrerPolicy="no-referrer-when-downgrade"
                                            src={driverLocation ?
                                                `https://www.google.com/maps/embed/v1/view?key=${process.env.NEXT_PUBLIC_MAPS_KEY}&center=${driverLocation.lat},${driverLocation.lng}&zoom=15&maptype=roadmap` :
                                                `https://maps.google.com/maps?q=${encodeURIComponent((activeBooking?.route?.split('→')[1] || 'Vadodara').trim())}&t=&z=13&ie=UTF8&iwloc=&output=embed`
                                            }
                                            className="grayscale-[0.2] contrast-[1.1] brightness-[1.05] transition-all duration-700 group-hover:grayscale-0"
                                        ></iframe>

                                        {/* Tracking Badge */}
                                        <div className="absolute top-6 right-6 flex flex-col gap-2 items-end">
                                            <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-2xl border border-white/50 flex items-center gap-2 animate-in slide-in-from-right duration-700">
                                                <div className={`w-2 h-2 rounded-full animate-pulse ${driverLocation ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                                                <p className="text-[10px] font-black text-[#0A192F] uppercase tracking-widest">{driverLocation ? 'Live GPS Active' : 'Searching for Signal'}</p>
                                            </div>
                                            {driverLocation && (
                                                <div className="bg-[#0A192F]/80 backdrop-blur-md px-3 py-1 text-white rounded-lg text-[8px] font-mono tracking-tighter">
                                                    COORD: {driverLocation.lat.toFixed(4)}, {driverLocation.lng.toFixed(4)}
                                                </div>
                                            )}
                                        </div>

                                        {/* Animated Vehicle Pin on Map */}
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none scale-125 md:scale-150">
                                            <div className="relative">
                                                <div className="absolute -inset-10 bg-blue-500/10 rounded-full animate-ping"></div>
                                                <div className="absolute -inset-6 bg-blue-500/20 rounded-full animate-pulse"></div>
                                                <div className="relative w-12 h-12 bg-white rounded-xl shadow-2xl flex items-center justify-center z-10 border-2 border-blue-600 transform -rotate-6 transition-all hover:rotate-0">
                                                    <Truck size={24} className="text-blue-600" />
                                                </div>
                                                {driverLocation && <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-white shadow-lg animate-bounce"></div>}
                                            </div>
                                        </div>

                                        {/* Luxury Map Controls Overlay */}
                                        <div className="absolute top-6 left-6 space-y-2">
                                            <div className="bg-[#0A192F] p-4 rounded-2xl shadow-2xl border border-white/10 flex items-center gap-4 animate-in slide-in-from-left duration-700">
                                                <div className="w-12 h-12 bg-[#FBBF24] rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/20 transform rotate-3">
                                                    <Navigation size={24} className="text-[#0A192F] animate-pulse" />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-blue-300 uppercase tracking-widest leading-none mb-1">GPS Connection</p>
                                                    <p className="text-sm font-black text-white">Active Signal Strong</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Route Overlay Info */}
                                        <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between gap-4">
                                            <div className="bg-[#0A192F]/95 backdrop-blur-xl px-6 py-4 rounded-[2rem] shadow-2xl border border-white/10 flex items-center gap-5 group/info transition-all hover:scale-[1.02]">
                                                <div className="relative">
                                                    <div className="absolute inset-0 bg-green-500/50 rounded-full blur-xl scale-150 animate-pulse"></div>
                                                    <div className="w-4 h-4 bg-green-500 rounded-full border-4 border-white shadow-lg relative z-10"></div>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em] mb-1">Current Sync</p>
                                                    <p className="text-sm font-extrabold text-white uppercase tracking-tight">Near {activeBooking?.route?.split('→')[0] || 'Vadodara Hub'}, Gujarat</p>
                                                </div>
                                            </div>
                                            <div className="bg-white/95 backdrop-blur-xl px-8 py-4 rounded-[2rem] shadow-2xl border border-white/50 text-right hover:scale-[1.02] transition-transform">
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mb-1">Estimated Arrival</p>
                                                <p className="text-base font-black text-[#1E3A8A] leading-none">{activeBooking?.route?.split('→')[1] || 'Ahmedabad'} • 3:30 PM Today</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Tracking Progress */}
                                    <div className="p-8 bg-white">
                                        <div className="flex justify-between mb-4">
                                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Shipment Progress</p>
                                            <p className="text-xs font-black text-[#1E3A8A]">65% Completed</p>
                                        </div>
                                        <div className="h-3 bg-gray-100 rounded-full overflow-hidden flex shadow-inner">
                                            <div className="h-full bg-gradient-to-r from-blue-600 to-green-500 w-[65%] rounded-full shadow-lg transition-all duration-1000"></div>
                                        </div>
                                        <div className="grid grid-cols-3 mt-4">
                                            <div>
                                                <p className="text-[10px] font-black text-gray-800">Mumbai</p>
                                                <p className="text-[8px] text-gray-400 font-bold uppercase">Pickup</p>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-[10px] font-black text-blue-600">Vadodara</p>
                                                <p className="text-[8px] text-gray-400 font-bold uppercase">Current</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] font-black text-gray-400">Delhi</p>
                                                <p className="text-[8px] text-gray-400 font-bold uppercase">Drop</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8">
                                        <h3 className="font-black text-[#0A192F] mb-6 flex items-center gap-2">
                                            <HistoryIcon size={20} className="text-blue-600" /> Milestone History
                                        </h3>
                                        <div className="space-y-8 relative">
                                            <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-gray-100"></div>
                                            {[
                                                { time: '10:45 AM', event: 'Departed from Surat Hub', status: 'completed' },
                                                { time: '06:30 AM', event: 'Reached Surat Crossing', status: 'completed' },
                                                { time: 'Yesterday', event: 'Pickup Confirmed - Mumbai', status: 'completed' },
                                            ].map((m, i) => (
                                                <div key={i} className="flex gap-6 relative z-10 pl-2">
                                                    <div className="w-8 h-8 rounded-lg bg-green-50 border border-green-200 flex items-center justify-center shrink-0">
                                                        <CheckCircle2 size={16} className="text-green-500" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-black text-[#0A192F]">{m.event}</p>
                                                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">{m.time}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Driver Identity Card */}
                                    <div className="bg-gradient-to-br from-[#0A192F] to-[#1E3A8A] rounded-[2.5rem] p-8 text-white shadow-2xl border border-white/10 relative overflow-hidden group/card shadow-blue-500/10 hover:shadow-blue-500/20 transition-all duration-500">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[60px]"></div>
                                        
                                        <div className="flex items-center gap-4 mb-8">
                                            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10 group-hover/card:scale-110 transition-transform duration-500">
                                                <Users className="text-blue-400" size={28} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-blue-300 uppercase tracking-widest leading-none mb-1.5 font-mono">Dispatcher In Command</p>
                                                <h4 className="text-xl font-black italic tracking-tighter uppercase">{activeBooking?.driver || 'Rahul Sharma'}</h4>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex justify-between items-center group-hover/card:bg-white/10 transition-all cursor-pointer" onClick={() => window.location.href = `tel:${activeBooking?.driverPhone || '+919283746501'}`}>
                                                <span className="text-[10px] font-black text-blue-200 uppercase tracking-widest">Phone Pulse</span>
                                                <span className="text-xs font-black flex items-center gap-2">{activeBooking?.driverPhone || '92837 46501'} <PhoneCall size={12} className="text-green-400" /></span>
                                            </div>
                                            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex justify-between items-center">
                                                <span className="text-[10px] font-black text-blue-200 uppercase tracking-widest">Vehicle Rig</span>
                                                <span className="text-xs font-black uppercase text-blue-100">{activeBooking?.vehicleNumber || activeBooking?.vehicle || 'GJ 01 AB 1234'}</span>
                                            </div>
                                            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex justify-between items-center">
                                                <span className="text-[10px] font-black text-blue-200 uppercase tracking-widest">Network Partner</span>
                                                <span className="text-xs font-black text-blue-100 truncate ml-4">{activeBooking?.transporter || 'Vedanco Logistics Net'}</span>
                                            </div>
                                        </div>

                                        <div className="mt-8 pt-8 border-t border-white/10 flex justify-between items-center">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                                <span className="text-[10px] font-black uppercase tracking-widest text-green-400">KYC Verified</span>
                                            </div>
                                            <ShieldCheck size={16} className="text-blue-400" />
                                        </div>

                                        <div className="grid grid-cols-2 gap-3 mt-8">
                                            <button
                                                onClick={() => window.location.href = `tel:${activeBooking?.driverPhone || '+919283746501'}`}
                                                className="bg-white text-[#1E3A8A] font-black py-3 rounded-xl hover:scale-105 transition-all text-[10px] uppercase shadow-lg shadow-white/10"
                                            >
                                                Call Now
                                            </button>
                                            <button 
                                                onClick={() => window.open(`https://wa.me/${(activeBooking?.driverPhone || '9283746501').replace(/\s+/g, '')}?text=Hello, regarding my shipment ${activeBooking?.id}...`, '_blank')}
                                                className="bg-blue-500/20 text-white border border-white/20 font-black py-3 rounded-xl hover:bg-white/10 transition-all text-[10px] uppercase ring-1 ring-white/10"
                                            >
                                                WhatsApp
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="md:col-span-2 bg-white rounded-[2rem] border border-gray-100 shadow-sm p-4 h-[400px] flex items-center justify-center relative overflow-hidden">
                                    <div className="absolute inset-0 bg-blue-50 opacity-10"></div>
                                    <div className="text-center relative z-10">
                                        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                            <MapPin className="text-blue-600 w-10 h-10 animate-bounce" />
                                        </div>
                                        <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Live Map Simulation</p>
                                        <p className="text-gray-500 mt-2 font-medium">Please enter a valid Booking ID to visualize tracking.</p>
                                    </div>
                                </div>
                                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
                                    <h3 className="font-black text-[#0A192F] mb-6 flex items-center gap-2">
                                        <HistoryIcon size={20} className="text-blue-600" /> Recent Tracking
                                    </h3>
                                    <div className="space-y-6">
                                        {bookings.slice(0, 3).map((b, i) => (
                                            <div key={i} className="flex gap-4 group cursor-pointer hover:bg-gray-50 p-2 rounded-xl transition-all">
                                                <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-[#FBBF24] group-hover:text-[#0A192F] transition-all">
                                                    <Truck size={18} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm text-gray-800">{b.id}</p>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase">{b.route}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                );
            case 'payments':
                return (
                    <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="p-8 border-b border-gray-100 bg-[#F8FAFC]/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-2xl font-black text-[#0A192F]">Transaction Ledger</h2>
                                <p className="text-gray-500 font-medium text-sm mt-1">Detailed history of advance and settlement payments.</p>
                            </div>
                            <div className="flex gap-2">
                                <span className="bg-blue-100 text-blue-700 font-black text-[10px] px-4 py-2 rounded-full uppercase tracking-widest border border-blue-200">Verified By Escrow</span>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-[#F8FAFC]">
                                    <tr>
                                        <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest">Job Reference</th>
                                        <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest">Total Value</th>
                                        <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest">30% Advance</th>
                                        <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest">70% Settlement</th>
                                        <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest">Cycle Status</th>
                                        <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest">Finance Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {bookings.map((booking, i) => (
                                        <tr key={i} className="hover:bg-blue-50/20 transition-all group">
                                            <td className="px-8 py-8">
                                                <p className="font-extrabold text-[#1E3A8A] text-base">{booking.id}</p>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Txn: {booking.advance_transaction_id || 'PENDING'}</p>
                                            </td>
                                            <td className="px-8 py-8 font-black text-[#0A192F] text-lg italic tracking-tighter">
                                                ₹ {booking.total_amount?.toLocaleString() || booking.amount}
                                            </td>
                                            <td className="px-8 py-8">
                                                <div className="flex items-center gap-2">
                                                    <CheckCircle2 size={16} className="text-green-500" />
                                                    <div>
                                                        <p className="font-bold text-gray-800">₹ {booking.advance_amount?.toLocaleString() || '---'}</p>
                                                        <p className="text-[9px] text-gray-400 font-black uppercase">{booking.advance_paid_at}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-8">
                                                {booking.remaining_paid ? (
                                                    <div className="flex items-center gap-2">
                                                        <CheckCircle2 size={16} className="text-green-500" />
                                                        <div>
                                                            <p className="font-bold text-gray-800">₹ {booking.remaining_amount?.toLocaleString()}</p>
                                                            <p className="text-[9px] text-gray-400 font-black uppercase">{booking.remaining_paid_at}</p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <Clock size={16} className="text-amber-500" />
                                                        <div>
                                                            <p className="font-bold text-amber-600">₹ {booking.remaining_amount?.toLocaleString() || '---'}</p>
                                                            <p className="text-[9px] text-gray-400 font-black uppercase">Pending Delivery</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-8 py-8">
                                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border-2 whitespace-nowrap ${
                                                    booking.payment_status === 'completed' ? 'bg-green-100 text-green-700 border-green-200' :
                                                    booking.payment_status === 'partial' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                                                    'bg-red-100 text-red-700 border-red-200'
                                                }`}>
                                                    {booking.payment_status === 'completed' ? 'Fully Settled' : 'Partially Paid'}
                                                </span>
                                            </td>
                                            <td className="px-8 py-8">
                                                <div className="flex items-center gap-3">
                                                    {booking.payment_status !== 'completed' && (
                                                        <button 
                                                            onClick={() => alert(`Initiating payment for ${booking.id}...`)}
                                                            className="bg-amber-500 text-white font-black text-[10px] uppercase px-4 py-2 rounded-xl hover:scale-105 transition-all shadow-lg flex items-center gap-2 whitespace-nowrap"
                                                        >
                                                            <Zap size={12} fill="white" /> Pay Now
                                                        </button>
                                                    )}
                                                    <button 
                                                        onClick={() => handleDownloadInvoice(booking)}
                                                        className="p-2 hover:bg-gray-100 rounded-xl transition-all text-gray-400 hover:text-blue-600"
                                                        title="View Invoice"
                                                    >
                                                        <FileText size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );
            case 'history':
                return (
                    <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden animate-in fade-in zoom-in duration-500">
                        <div className="p-8 border-b border-gray-100 flex justify-between items-end">
                            <div>
                                <h2 className="text-2xl font-black text-[#0A192F]">Past Shipments</h2>
                                <p className="text-gray-400 font-bold text-sm">Download invoices and review your delivery logs.</p>
                            </div>
                            <button className="flex items-center gap-2 bg-gray-100 px-6 py-2 rounded-xl font-bold text-gray-600 hover:bg-[#FBBF24] hover:text-[#0A192F] transition-all">
                                <Calendar size={18} /> Filter by Date
                            </button>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                            {bookings.filter(b => b.status === 'Delivered').map((b, i) => (
                                <div key={i} className="border border-gray-100 bg-[#F8FAFC]/50 p-6 rounded-[2rem] hover:shadow-xl hover:bg-white transition-all cursor-pointer group">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="bg-white p-3 rounded-2xl shadow-sm">
                                            <Package className="text-blue-600" />
                                        </div>
                                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Delivered</span>
                                    </div>
                                    <h4 className="font-extrabold text-lg text-[#0A192F] mb-1">{b.route}</h4>
                                    <p className="text-xs text-gray-400 font-bold mb-6">Completed on {b.date}</p>
                                    <div className="flex flex-col gap-4 pt-8 border-t border-gray-100">
                                        <div className="flex items-center justify-between">
                                            <p className="font-extrabold text-2xl text-[#1E3A8A] italic tracking-tighter">{b.amount}</p>
                                            <button 
                                                onClick={() => {
                                                    setActiveBooking(b);
                                                    setIsTracking(true);
                                                    setActiveTab('tracking');
                                                }}
                                                className="bg-blue-50 text-blue-600 font-black text-[10px] px-4 py-2 rounded-xl uppercase hover:bg-blue-600 hover:text-white transition-all flex items-center gap-2 border border-blue-100 shadow-sm"
                                            >
                                                <Truck size={12} /> Track Again
                                            </button>
                                        </div>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); handleDownloadInvoice(b); }}
                                            className="w-full bg-[#1E3A8A] text-white font-black py-4 rounded-2xl hover:bg-blue-800 hover:scale-[1.02] transition-all text-[10px] uppercase tracking-widest shadow-xl flex items-center justify-center gap-2"
                                        >
                                            <FileText size={16} /> View Invoice PDF
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case 'settings':
                return (
                    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
                        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-10">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-2xl font-black text-[#0A192F]">Account Settings</h2>
                                <button
                                    onClick={toggleEdit}
                                    className={`flex items-center gap-2 px-6 py-2 rounded-xl font-bold transition-all ${isEditing ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}
                                >
                                    {isEditing ? <><Check size={18} /> Save Changes</> : <><Edit2 size={18} /> Edit Profile</>}
                                </button>
                            </div>

                            <div className="space-y-8">
                                <div className="flex flex-col md:flex-row gap-8 items-center border-b border-gray-100 pb-8">
                                    <div className="relative group">
                                        <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center text-[#1E3A8A] text-3xl font-black shadow-inner overflow-hidden">
                                            {userProfile.avatar ? (
                                                <img src={userProfile.avatar} alt="Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                getInitials(userProfile.name)
                                            )}
                                        </div>
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            className="absolute bottom-0 right-0 p-2 bg-[#FBBF24] rounded-full text-[#0A192F] shadow-lg hover:scale-110 active:scale-90 transition-all border-2 border-white"
                                        >
                                            <Camera size={16} />
                                        </button>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleAvatarChange}
                                            className="hidden"
                                            accept="image/*"
                                        />
                                    </div>

                                    <div className="space-y-4 flex-1 text-center md:text-left">
                                        {isEditing ? (
                                            <div className="space-y-2">
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Full Name</p>
                                                <input
                                                    type="text"
                                                    value={tempProfile.name}
                                                    onChange={(e) => setTempProfile({ ...tempProfile, name: e.target.value })}
                                                    className="w-full md:w-80 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#1E3A8A] font-bold text-[#0A192F]"
                                                />
                                            </div>
                                        ) : (
                                            <div>
                                                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Company Primary Contact</p>
                                                <h3 className="text-xl font-extrabold text-[#0A192F]">{userProfile.name}</h3>
                                            </div>
                                        )}
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            className="bg-gray-100 px-6 py-2 rounded-xl text-sm font-bold text-gray-600 hover:bg-[#1E3A8A] hover:text-white transition-all"
                                        >
                                            Change Avatar
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 p-4 bg-[#F8FAFC] rounded-2xl border border-gray-100 group transition-all">
                                            <User className="text-gray-400" />
                                            <div className="flex-1">
                                                <p className="text-[10px] font-black text-gray-400 uppercase">Email Address</p>
                                                {isEditing ? (
                                                    <input
                                                        type="email"
                                                        value={tempProfile.email}
                                                        onChange={(e) => setTempProfile({ ...tempProfile, email: e.target.value })}
                                                        className="w-full bg-transparent outline-none font-bold text-[#0A192F] text-sm"
                                                    />
                                                ) : (
                                                    <p className="text-sm font-bold text-[#0A192F]">{userProfile.email}</p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 p-4 bg-[#F8FAFC] rounded-2xl border border-gray-100 group transition-all">
                                            <div className="text-gray-400 font-bold text-xs ml-1">+91</div>
                                            <div className="flex-1">
                                                <p className="text-[10px] font-black text-gray-400 uppercase">Phone Number</p>
                                                {isEditing ? (
                                                    <input
                                                        type="tel"
                                                        value={tempProfile.phone}
                                                        onChange={(e) => setTempProfile({ ...tempProfile, phone: e.target.value })}
                                                        className="w-full bg-transparent outline-none font-bold text-[#0A192F] text-sm"
                                                    />
                                                ) : (
                                                    <p className="text-sm font-bold text-[#0A192F]">+91 {userProfile.phone}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 p-4 bg-[#F8FAFC] rounded-2xl border border-gray-100 group hover:border-[#FBBF24] transition-all cursor-pointer">
                                            <CreditCard className="text-gray-400 group-hover:text-[#FBBF24]" />
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase">Payment Method</p>
                                                <p className="text-sm font-bold text-[#0A192F]">Corporate Credit Card</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 p-4 bg-[#F8FAFC] rounded-2xl border border-gray-100 group hover:border-[#FBBF24] transition-all cursor-pointer">
                                            <Bell className="text-gray-400 group-hover:text-[#FBBF24]" />
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase">Notifications</p>
                                                <p className="text-sm font-bold text-[#0A192F]">Email & WhatsApp Active</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-12 flex justify-between items-center opacity-70 hover:opacity-100 transition-opacity">
                                <button onClick={() => router.push('/')} className="flex items-center gap-2 text-red-500 font-bold hover:underline">
                                    <LogOut size={18} /> Sign Out Account
                                </button>
                                <p className="text-[10px] font-bold text-gray-400 uppercase">Subscription: Enterprise v2.0</p>
                            </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Navbar />

            <div className="flex pt-16 h-screen overflow-hidden">

                {/* Sidebar - Desktop Only */}
                <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col shrink-0">
                    <nav className="flex-1 p-4 space-y-2 mt-4">
                        {[
                            { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={20} /> },
                            { id: 'bookings', label: 'My Bookings', icon: <Package size={20} /> },
                            { id: 'tracking', label: 'Track Shipment', icon: <Truck size={20} /> },
                            { id: 'payments', label: 'Payments', icon: <Wallet size={20} /> },
                            { id: 'history', label: 'History', icon: <HistoryIcon size={20} /> },
                            { id: 'settings', label: 'Settings', icon: <SettingsIcon size={20} /> }
                        ].map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-bold text-sm ${activeTab === item.id
                                    ? 'bg-[#1E3A8A] text-white shadow-xl shadow-blue-200 translate-x-1'
                                    : 'text-gray-400 hover:bg-gray-50 hover:text-[#1E3A8A]'
                                    }`}
                            >
                                <div className={`p-2 rounded-lg ${activeTab === item.id ? 'bg-white/10' : ''}`}>
                                    {item.icon}
                                </div>
                                {item.label}
                            </button>
                        ))}
                    </nav>

                    <div className="p-4 border-t border-gray-100">
                        <div className="bg-gradient-to-br from-[#0A192F] to-[#1E3A8A] rounded-2xl p-6 text-white text-center shadow-lg">
                            <p className="text-[10px] font-black text-blue-300 mb-1 uppercase tracking-widest">Support Line</p>
                            <p className="text-xs font-extrabold mb-4">24/7 Priority Access</p>
                            <button
                                onClick={handleCallAgent}
                                className="w-full bg-[#FBBF24] text-[#0A192F] text-xs font-extrabold py-3 rounded-xl hover:bg-white transition-all transform hover:scale-105 active:scale-95"
                            >
                                Call Agent
                            </button>
                        </div>
                    </div>
                </aside>


                {/* Main Content */}
                <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-[#F8FAFC] pb-24 md:pb-8">

                    {/* Header Area */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 md:mb-10 gap-4">
                        <div>
                            <h1 className="text-2xl md:text-3xl font-black text-[#0A192F]">{userProfile.name}</h1>
                            <p className="text-xs md:text-sm text-gray-500 font-medium whitespace-nowrap overflow-hidden text-ellipsis">Vedanco Logistics • {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</p>
                        </div>

                        <div className="flex items-center gap-4">
                            <form onSubmit={handleHeaderSearch} className="relative hidden lg:block">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Booking ID or LR..."
                                    className="pl-12 pr-4 py-3 bg-white border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 w-64 shadow-sm font-medium text-sm"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </form>
                            <div className="flex items-center bg-white p-1 rounded-2xl border border-gray-100 shadow-sm relative">
                                <button
                                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                                    className={`p-3 transition-colors relative group ${isNotificationsOpen ? 'text-[#1E3A8A] bg-blue-50' : 'text-gray-400 hover:text-blue-600'}`}
                                >
                                    <Bell size={20} className={hasUnread ? 'animate-bounce' : ''} />
                                    {hasUnread && (
                                        <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
                                    )}
                                </button>

                                {/* Notifications Dropdown */}
                                {isNotificationsOpen && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setIsNotificationsOpen(false)}></div>
                                        <div className="absolute right-0 top-full mt-4 w-80 bg-white rounded-[1.5rem] shadow-2xl border border-gray-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
                                            <div className="p-5 border-b border-gray-50 flex items-center justify-between bg-white">
                                                <h3 className="font-black text-[#0A192F]">Notifications</h3>
                                                <button onClick={markAllAsRead} className="text-[10px] font-black text-blue-600 hover:underline uppercase tracking-widest">Mark all as read</button>
                                            </div>
                                            <div className="max-h-[350px] overflow-y-auto">
                                                {notifications.length > 0 ? (
                                                    notifications.map((n) => (
                                                        <div key={n.id} className={`p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer relative ${!n.read ? 'bg-blue-50/20' : ''}`}>
                                                            {!n.read && <div className="absolute left-2 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-600 rounded-full"></div>}
                                                            <div className="flex justify-between items-start mb-1">
                                                                <div className="flex items-center gap-2">
                                                                    {n.type === 'smart' ? <Zap size={14} className="text-amber-500" /> : <div className="w-2 h-2 rounded-full bg-blue-400"></div>}
                                                                    <p className="font-bold text-sm text-[#0A192F]">{n.title}</p>
                                                                </div>
                                                                <p className="text-[10px] font-medium text-gray-400 whitespace-nowrap ml-2">{n.time}</p>
                                                            </div>
                                                            <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{n.message}</p>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="p-10 text-center">
                                                        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                                                            <Bell size={20} className="text-gray-300" />
                                                        </div>
                                                        <p className="text-sm font-bold text-gray-400">No new notifications</p>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="p-4 bg-gray-50/50 text-center">
                                                <button className="text-xs font-black text-gray-500 hover:text-[#0A192F] transition-colors">View All Activities</button>
                                            </div>
                                        </div>
                                    </>
                                )}
                                <button
                                    onClick={() => router.push('/')}
                                    className="flex items-center gap-2 bg-[#1E3A8A] text-white font-black px-6 py-3 rounded-xl shadow-lg shadow-blue-100 hover:bg-[#0A192F] transition-all transform active:scale-95"
                                >
                                    <PlusCircle size={18} /> New Trip
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Dynamic Page Content */}
                    <div className="min-h-[calc(100vh-200px)]">
                        {renderContent()}
                    </div>
                </main>
                {/* Mobile Bottom Navigation */}
                <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-gray-100 p-2 flex justify-around items-center z-[100] shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
                    {[
                        { id: 'overview', icon: <LayoutDashboard size={20} />, label: 'Home' },
                        { id: 'bookings', icon: <Package size={20} />, label: 'Trips' },
                        { id: 'tracking', icon: <Truck size={20} />, label: 'Track' },
                        { id: 'settings', icon: <SettingsIcon size={20} />, label: 'Profile' }
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all ${activeTab === item.id ? 'text-[#1E3A8A] bg-blue-50' : 'text-gray-400'}`}
                        >
                            {item.icon}
                            <span className="text-[10px] font-black mt-1 uppercase tracking-tighter">{item.label}</span>
                        </button>
                    ))}
                </div>
            </div>

        </div>
    );
}
