'use client';
// Force recompile: Syncing Admin Dashboard state with Transporter workflow.

import { useState, useEffect } from 'react';
import {
    LayoutDashboard,
    Package,
    Users,
    Truck,
    Settings,
    Search,
    Bell,
    Wallet,
    Mail,
    LogOut,
    TrendingUp,
    ChevronRight,
    MapPin,
    BarChart3,
    CreditCard,
    ShieldCheck,
    Menu,
    X,
    AlertCircle,
    PhoneCall,
    Navigation,
    FileText,
    Download
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { io } from 'socket.io-client';
import { supabase } from '@/lib/supabase';
import { generateInvoicePDF, calculateInvoiceValues, createInvoiceRecord } from '@/lib/invoiceUtils';

const socket = io('http://localhost:5001');

export default function AdminDashboard() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [bookings, setBookings] = useState<any[]>([]);
    const [payoutRequests, setPayoutRequests] = useState<any[]>([]);
    const [inquiries, setInquiries] = useState<any[]>([]);
    const [transporters, setTransporters] = useState<any[]>([]);
    const [clients, setClients] = useState<any[]>([]);
    const [invoices, setInvoices] = useState<any[]>([]);
    const [invoiceSearch, setInvoiceSearch] = useState('');
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [notifications, setNotifications] = useState<any[]>([
        { id: 1, title: 'New Payout Request', message: 'FleetPro Logistics requested ₹ 2,15,400', time: '5 mins ago', type: 'payout', read: false },
        { id: 2, title: 'New Inquiry', message: 'Mahesh Kumar sent a message regarding Corporate Partnership', time: '12 mins ago', type: 'inquiry', read: false },
        { id: 3, title: 'Shipment Alert', message: 'Booking #VED-782910 is delayed in Mumbai', time: '1 hour ago', type: 'alert', read: true },
        { id: 4, title: 'New Registration', message: 'Express Way registered as a new Transporter', time: '3 hours ago', type: 'user', read: true },
    ]);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
    const [platformSettings, setPlatformSettings] = useState({
        basePrice: 50,
        platformFee: 15,
        gstNumber: '24AAAAA0000A1Z5',
        supportEmail: 'support@vedanco.com',
        notificationsEnabled: true,
        advancePercentage: 30
    });
    const [adminWallet, setAdminWallet] = useState({
        escrowBalance: 1245000,
        totalAdvanceCollected: 4850000,
        pendingApprovals: 0,
        rejectedPayments: 12
    });
    const [approvalLogs, setApprovalLogs] = useState<any[]>([]);
    const [selectedScreenshot, setSelectedScreenshot] = useState<string | null>(null);
    const [sosAlerts, setSosAlerts] = useState<any[]>([]);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [selectedBookingForAssign, setSelectedBookingForAssign] = useState<any>(null);
    const [assignmentData, setAssignmentData] = useState({
        driverName: '',
        driverPhone: '',
        vehicleNumber: '',
        transporterName: ''
    });

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    useEffect(() => {
        const session = localStorage.getItem('vedanco_admin_session');
        if (!session) {
            router.push('/admin');
            return;
        }
        setIsLoading(false);

        // Listen for live socket updates
        socket.on('admin:bookingUpdate', (booking) => {
            setBookings((prev: any[]) => {
                const existingIndex = prev.findIndex(b => b.id === booking.id);
                if (existingIndex > -1) {
                    const next = [...prev];
                    next[existingIndex] = { ...next[existingIndex], ...booking };
                    return next;
                }
                return [booking, ...prev];
            });
        });

        socket.on('admin:bookingDelete', (id) => {
            setBookings(prev => prev.filter(b => b.id !== id));
        });

        const loadData = async () => {
            const savedBookings = JSON.parse(localStorage.getItem('vedanco_bookings') || '[]');
            if (savedBookings.length > 0) setBookings(savedBookings);

            const payouts = JSON.parse(localStorage.getItem('vedanco_payout_requests') || '[]');
            setPayoutRequests(payouts);

            const sos = JSON.parse(localStorage.getItem('vedanco_sos_alerts') || '[]');
            setSosAlerts(sos);

            const inqs = JSON.parse(localStorage.getItem('vedanco_inquiries') || '[]');
            setInquiries(inqs);
        };

        loadData();
        const interval = setInterval(loadData, 5000);
        
        return () => {
            clearInterval(interval);
            socket.off('admin:bookingUpdate');
            socket.off('admin:bookingDelete');
        };
    }, [router]);

    const handleAssignCrew = () => {
        if (!selectedBookingForAssign) return;

        const updatedBookings = bookings.map(b => {
            if (b.id === selectedBookingForAssign.id) {
                return {
                    ...b,
                    status: 'DRIVER_ASSIGNED',
                    driver: assignmentData.driverName,
                    driverPhone: assignmentData.driverPhone,
                    vehicleNumber: assignmentData.vehicleNumber,
                    transporter: assignmentData.transporterName,
                    assignedAt: new Date().toLocaleString(),
                    tripToken: `vd-${Math.random().toString(36).substr(2, 5)}`
                };
            }
            return b;
        });

        setBookings(updatedBookings);
        localStorage.setItem('vedanco_bookings', JSON.stringify(updatedBookings));

        // Create notification for client
        const notifications = JSON.parse(localStorage.getItem('vedanco_notifications') || '[]');
        const newNotif = {
            id: Date.now(),
            title: 'Truck Assigned! ✅',
            message: `Crew assigned for ${selectedBookingForAssign.id}. Driver: ${assignmentData.driverName} (Truck: ${assignmentData.vehicleNumber})`,
            time: 'Just now',
            type: 'user',
            read: false
        };
        localStorage.setItem('vedanco_notifications', JSON.stringify([newNotif, ...notifications]));

        setIsAssignModalOpen(false);
        setAssignmentData({ driverName: '', driverPhone: '', vehicleNumber: '', transporterName: '' });
        showToast('Assignment Successful! SMS Link sent to driver.', 'success');
    };

    const handleSosAction = (id: string, action: string) => {
        if (action === 'Resolve') {
            let currentSos = JSON.parse(localStorage.getItem('vedanco_sos_alerts') || '[]');
            currentSos = currentSos.map((s: any) => s.id === id ? { ...s, status: 'resolved' } : s);
            localStorage.setItem('vedanco_sos_alerts', JSON.stringify(currentSos));
            setSosAlerts(currentSos);
            showToast('Emergency marked as safely resolved.', 'success');
        } else if (action === 'Contact') {
            showToast('Initiating secure line to driver...', 'success');
        } else if (action === 'Track') {
            showToast('Live tracking activated for emergency coordinates.', 'success');
        }
    };

    const handlePayoutAction = (id: string, action: 'Approve' | 'Reject') => {
        const updated = payoutRequests.map(r =>
            r.id === id ? { ...r, status: action === 'Approve' ? 'APPROVED & PAID' : 'Rejected' } : r
        );
        setPayoutRequests(updated);
        localStorage.setItem('vedanco_payout_requests', JSON.stringify(updated));

        // Sync with Bookings if it's an approval
        if (action === 'Approve') {
            // ✅ THE KEY FIX: Directly update vedanco_driver_trip
            // The Driver Dashboard polls THIS key every 3 seconds
            const driverTrip = localStorage.getItem('vedanco_driver_trip');
            if (driverTrip) {
                const parsed = JSON.parse(driverTrip);
                const updatedTrip = { ...parsed, remaining_paid: true, payment_status: 'completed' };
                localStorage.setItem('vedanco_driver_trip', JSON.stringify(updatedTrip));
            }

            // Also update global bookings pool
            const currentBookings = JSON.parse(localStorage.getItem('vedanco_bookings') || '[]');
            const updatedBookings = currentBookings.map((b: any) => {
                if (b.status === 'Reached Destination' || b.order_status === 'Awaiting Final Payment') {
                    return { ...b, remaining_paid: true, status: 'Released', payment_status: 'completed' };
                }
                return b;
            });
            localStorage.setItem('vedanco_bookings', JSON.stringify(updatedBookings));
            setBookings(updatedBookings);
        }

        showToast(action === 'Approve' ? '✅ Payout Approved! Driver payment unlocked.' : 'Payout request rejected', action === 'Approve' ? 'success' : 'error');
    };

    const handleInquiryAction = (id: string) => {
        const updated = inquiries.map(q => q.id === id ? { ...q, status: 'Resolved' } : q);
        setInquiries(updated);
        localStorage.setItem('vedanco_inquiries', JSON.stringify(updated));
        showToast('Inquiry marked as resolved');
    };

    const markNotificationRead = (id: number) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const clearNotifications = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setIsNotificationsOpen(false);
    };

    const updateBookingStatus = (id: string, nextStatus: string) => {
        const updated = bookings.map(b => b.id === id ? { ...b, status: nextStatus } : b);
        setBookings(updated);
        localStorage.setItem('vedanco_bookings', JSON.stringify(updated));
    };

    const handleVerifyDelivery = () => {
        if (!selectedBookingForAssign) return;
        updateBookingStatus(selectedBookingForAssign.id, 'VERIFIED');
        setIsAssignModalOpen(false);
        showToast('Delivery Verified! Load is now in Settlement phase.', 'success');
    };

    const handleCompleteTrip = () => {
        if (!selectedBookingForAssign) return;
        
        const amountStr = String(selectedBookingForAssign.amount || '0').replace(/\D/g, '');
        const totalAmount = parseInt(amountStr);
        const commission = totalAmount * 0.10;
        const netCredit = totalAmount - commission;

        const updated = bookings.map(b => {
            if (b.id === selectedBookingForAssign.id) {
                return { 
                    ...b, 
                    status: 'COMPLETED',
                    payment_status: 'PAID',
                    commission_deducted: commission,
                    transporter_credit: netCredit,
                    completion_date: new Date().toLocaleDateString()
                };
            }
            return b;
        });

        setBookings(updated);
        localStorage.setItem('vedanco_bookings', JSON.stringify(updated));
        
        // Log to Payments Audit (simulated via status update in bookings table)
        setIsAssignModalOpen(false);
        showToast(`Trip Completed! ₹${netCredit} credited to Transporter wallet.`, 'success');
    };


    const handleDownloadInvoice = (invoice: any) => {
        const booking = bookings.find(b => b.id === invoice.trip_id) || {
            id: invoice.trip_id,
            route: 'Unknown → Unknown',
            vehicle: 'Truck',
            amount: invoice.freight_amount
        };

        generateInvoicePDF({
            id: invoice.id,
            trip_id: invoice.trip_id,
            client_name: invoice.client_id || 'Client',
            client_email: invoice.client_id || 'client@example.com',
            pickup_location: booking.route?.split('→')[0]?.trim() || 'N/A',
            drop_location: booking.route?.split('→')[1]?.trim() || 'N/A',
            truck_type: booking.vehicle || 'Truck',
            distance_km: 450,
            freight_amount: invoice.freight_amount,
            gst_amount: invoice.gst_amount,
            platform_fee: invoice.platform_fee,
            total_amount: invoice.total_amount,
            payment_status: invoice.status === 'paid' ? 'Paid' : 'Unpaid',
            delivery_date: new Date(invoice.created_at).toLocaleDateString(),
            transporter_id: invoice.transporter_id || 'N/A',
            client_id: invoice.client_id
        });
    };

    const handleLogout = () => {
        localStorage.removeItem('vedanco_admin_session');
        router.push('/admin');
    };

    const handleApproveAdvance = (bookingId: string) => {
        const updatedBookings = bookings.map(b => {
            if (b.id === bookingId) {
                return {
                    ...b,
                    status: 'Advance Confirmed',
                    order_status: 'Active',
                    payment_status: 'Advance Confirmed',
                    approved_by: 'ADMIN_CHIEF',
                    approved_at: new Date().toISOString()
                };
            }
            return b;
        });
        setBookings(updatedBookings);
        localStorage.setItem('vedanco_bookings', JSON.stringify(updatedBookings));


        // Update wallet
        const approvedBooking = bookings.find(b => b.id === bookingId);
        if (approvedBooking) {
            const advance = approvedBooking.advance_amount || (approvedBooking.total_amount * 0.3);
            setAdminWallet(prev => ({
                ...prev,
                escrowBalance: prev.escrowBalance + advance,
                totalAdvanceCollected: prev.totalAdvanceCollected + advance,
                pendingApprovals: prev.pendingApprovals - 1
            }));

            // Store log
            const newLog = {
                id: `LOG-${Date.now()}`,
                type: 'APPROVAL',
                bookingId: bookingId,
                adminId: 'ADMIN_CHIEF',
                amount: advance,
                time: new Date().toLocaleString()
            };
            const updatedLogs = [newLog, ...approvalLogs];
            setApprovalLogs(updatedLogs);
            localStorage.setItem('vedanco_approval_logs', JSON.stringify(updatedLogs));
        }

        showToast(`✅ Advance Approved for ${bookingId}! Trip is now Active.`);
    };

    const handleRejectAdvance = (bookingId: string, reason: string) => {
        const updatedBookings = bookings.map(b => {
            if (b.id === bookingId) {
                return {
                    ...b,
                    status: 'Payment Rejected',
                    rejection_reason: reason,
                    rejected_by: 'ADMIN_CHIEF',
                    rejected_at: new Date().toISOString()
                };
            }
            return b;
        });
        setBookings(updatedBookings);
        localStorage.setItem('vedanco_bookings', JSON.stringify(updatedBookings));


        setAdminWallet(prev => ({
            ...prev,
            pendingApprovals: prev.pendingApprovals - 1,
            rejectedPayments: prev.rejectedPayments + 1
        }));

        // Store log
        const newLog = {
            id: `LOG-${Date.now()}`,
            type: 'REJECTION',
            bookingId: bookingId,
            adminId: 'ADMIN_CHIEF',
            reason: reason,
            time: new Date().toLocaleString()
        };
        const updatedLogs = [newLog, ...approvalLogs];
        setApprovalLogs(updatedLogs);
        localStorage.setItem('vedanco_approval_logs', JSON.stringify(updatedLogs));

        showToast(`❌ Payment Rejected for ${bookingId}. Reason: ${reason}`, 'error');
    };


    const totalRevenue = bookings.reduce((sum, b) => {
        const val = parseInt(b.amount?.toString().replace(/\D/g, '') || '0');
        return sum + (isNaN(val) ? 0 : val);
    }, 0);

    const stats = [
        { label: 'Total Revenue', value: `₹ ${(totalRevenue / 1000).toFixed(1)}K`, change: '+14%', icon: <TrendingUp className="text-green-500" /> },
        { label: 'Total Bookings', value: bookings.length.toString(), change: '+8%', icon: <Package className="text-blue-500" /> },
        { label: 'Active Trucks', value: bookings.filter(b => b.status === 'In Transit').length.toString(), change: 'Live', icon: <Truck className="text-amber-500" /> },
        { label: 'New Inquiries', value: inquiries.filter(q => q.status === 'New').length.toString(), change: 'Action Required', icon: <Users className="text-red-500" /> }
    ];


    const getStatusStyle = (status: string) => {
        const s = status?.toLowerCase();
        if (s?.includes('approved') || s?.includes('delivered')) return 'bg-green-100 text-green-700 border-green-200';
        if (s?.includes('transit')) return 'bg-blue-100 text-blue-700 border-blue-200';
        if (s?.includes('pending') || s?.includes('dispatch')) return 'bg-amber-100 text-amber-700 border-amber-200';
        return 'bg-gray-100 text-gray-700 border-gray-200';
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0A192F] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-blue-400 font-bold animate-pulse uppercase tracking-[0.2em] text-[10px]">Accessing Control Center...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex overflow-hidden">
            {isMobileMenuOpen && (
                <div 
                    className="fixed inset-0 bg-[#0A192F]/50 backdrop-blur-sm z-40 md:hidden animate-in fade-in"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}
            
            {/* Sidebar */}
            <aside className={`w-64 bg-[#0A192F] h-screen fixed flex flex-col z-50 transition-transform duration-300 md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-6">
                    <p className="text-[10px] font-black text-gray-400/50 uppercase tracking-[0.3em] mb-8">Main Menu</p>

                    <nav className="space-y-1">
                        {[
                            { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} /> },
                            { id: 'invoices_mgmt', label: 'BILLING & INVOICES', icon: <FileText size={18} /> },
                            { id: 'loads', label: 'Manage Loads', icon: <Package size={18} /> },
                            { id: 'advance-approvals', label: 'Advance Approvals', icon: <ShieldCheck size={18} /> },
                            { id: 'payouts', label: 'Payout Requests', icon: <Wallet size={18} /> },
                            { id: 'sos', label: 'SOS Monitor', icon: <AlertCircle size={18} /> },
                            { id: 'payments', label: 'Payments Audit', icon: <CreditCard size={18} /> },
                            { id: 'inquiries', label: 'Inquiries', icon: <Mail size={18} /> },
                            { id: 'transporters', label: 'Transporters', icon: <Truck size={18} /> },
                            { id: 'clients', label: 'Clients', icon: <Users size={18} /> },
                            { id: 'settings', label: 'Settings', icon: <Settings size={18} /> }
                        ].map((item) => (
                          // Force sync
                            <button
                                key={item.id}
                                onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
                                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-bold text-xs ${activeTab === item.id
                                    ? 'bg-blue-600/20 text-white border border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.15)]'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                            >
                                <span className={activeTab === item.id ? 'text-blue-400' : 'text-gray-500 group-hover:text-blue-400'}>{item.icon}</span>
                                {item.label}
                                {(item.id === 'payouts' && payoutRequests.some(r => r.status === 'Pending Approval')) && (
                                    <span className="ml-auto w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shadow-lg"></span>
                                )}
                                {(item.id === 'advance-approvals' && adminWallet.pendingApprovals > 0) && (
                                    <span className="ml-auto bg-amber-500 text-[8px] text-white px-1.5 py-0.5 rounded-full font-black animate-bounce">
                                        {adminWallet.pendingApprovals}
                                    </span>
                                )}
                                {(item.id === 'sos') && (
                                    <span className="ml-auto bg-red-500 text-[8px] text-white px-1.5 py-0.5 rounded-full font-black animate-pulse tracking-widest shadow-lg">
                                        LIVE
                                    </span>
                                )}

                                {(item.id === 'inquiries' && inquiries.some(n => n.status === 'New')) && (
                                    <span className="ml-auto w-1.5 h-1.5 bg-blue-500 rounded-full shadow-lg"></span>
                                )}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="mt-auto p-6 border-t border-white/5">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-red-400/60 font-bold text-xs hover:text-red-400 hover:bg-red-400/10 transition-all uppercase tracking-widest"
                    >
                        <LogOut size={18} /> Log Out
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 md:ml-64 min-h-screen">
                {/* Header Area */}
                <div className="sticky top-0 bg-[#F8FAFC]/80 backdrop-blur-xl border-b border-gray-200/50 p-6 md:px-10 z-40">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <button 
                                onClick={() => setIsMobileMenuOpen(true)}
                                className="md:hidden p-2 text-[#0A192F] hover:bg-gray-200 rounded-xl transition-colors"
                            >
                                <Menu size={24} />
                            </button>
                            <div>
                                <h1 className="text-2xl font-black text-[#0A192F] tracking-tight text-blue-600">Admin Control & Billing</h1>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1 hidden sm:block">Manage Vedanco Logistics operations</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={16} />
                                <input
                                    type="text"
                                    placeholder="Search bookings..."
                                    className="pl-12 pr-6 py-3.5 bg-white border border-gray-200 rounded-2xl outline-none text-sm w-72 shadow-sm font-medium focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div className="relative">
                                <button
                                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                                    className={`p-3.5 bg-white border border-gray-200 rounded-2xl text-gray-400 hover:text-blue-600 hover:shadow-lg transition-all relative ${isNotificationsOpen ? 'ring-2 ring-blue-500/20 text-blue-600 border-blue-200' : ''}`}
                                >
                                    <Bell size={20} className={notifications.some(n => !n.read) ? 'animate-bounce' : ''} />
                                    {notifications.some(n => !n.read) && (
                                        <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full border-2 border-white shadow-sm"></span>
                                    )}
                                </button>

                                {isNotificationsOpen && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setIsNotificationsOpen(false)}></div>
                                        <div className="absolute right-0 top-full mt-4 w-96 bg-white rounded-[2rem] shadow-2xl border border-gray-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
                                            <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                                                <h3 className="font-black text-[#0A192F]">Notifications</h3>
                                                <button onClick={clearNotifications} className="text-[10px] font-black text-blue-600 hover:underline uppercase tracking-widest">Mark read</button>
                                            </div>
                                            <div className="max-h-[350px] overflow-y-auto">
                                                {notifications.length > 0 ? (
                                                    notifications.map((n) => (
                                                        <div key={n.id} className={`p-5 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-all ${!n.read ? 'bg-blue-50/20' : ''}`}>
                                                            <div className="flex justify-between items-start mb-1">
                                                                <p className="font-bold text-sm text-[#0A192F]">{n.title}</p>
                                                                <p className="text-[10px] text-gray-400 font-bold uppercase">{n.time}</p>
                                                            </div>
                                                            <p className="text-xs text-gray-500 leading-relaxed font-medium">{n.message}</p>
                                                        </div>
                                                    ))
                                                ) : <div className="p-10 text-center text-gray-400 font-bold italic">No new signals</div>}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Dashboard Viewport */}
                <div className="p-6 md:p-10 space-y-12">
                    {/* Wallet System Bar */}
                    <div className="bg-[#0A192F] rounded-[2rem] p-8 text-white flex flex-wrap items-center justify-between gap-8 shadow-2xl border border-blue-500/20">
                        <div className="flex items-center gap-6">
                            <div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/30">
                                <Wallet className="text-blue-400" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Admin Escrow Balance</p>
                                <h2 className="text-3xl font-black tracking-tighter text-blue-400">₹ {adminWallet.escrowBalance.toLocaleString()}</h2>
                            </div>
                        </div>
                        <div className="flex gap-12">
                            <div>
                                <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Total Adv. Collected</p>
                                <p className="text-lg font-bold text-white">₹ {(adminWallet.totalAdvanceCollected / 100000).toFixed(2)}L</p>
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Pending Approvals</p>
                                <p className="text-lg font-bold text-amber-400">{adminWallet.pendingApprovals}</p>
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Rejected Payments</p>
                                <p className="text-lg font-bold text-red-400">{adminWallet.rejectedPayments}</p>
                            </div>
                        </div>
                        <button onClick={() => setActiveTab('payments')} className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black px-8 py-3.5 rounded-xl uppercase tracking-widest transition-all">Audit Ledger</button>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

                        {stats.map((s, i) => (
                            <div key={i} className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-500 group relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/50 rounded-bl-[100px] -z-0 transition-transform group-hover:scale-150 duration-500" />
                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-10">
                                        <div className="p-4 bg-gray-50 shadow-inner rounded-2xl transition-all duration-500 group-hover:bg-[#0A192F] group-hover:text-white group-hover:rotate-6">
                                            {s.icon}
                                        </div>
                                        <div className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100 uppercase tracking-widest">
                                            {s.change}
                                        </div>
                                    </div>
                                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">{s.label}</p>
                                    <h3 className="text-3xl font-black text-[#0A192F] tracking-tighter">{s.value}</h3>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Dynamic Sections */}
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {activeTab === 'overview' && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                                    <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
                                        <h2 className="text-xl font-black text-[#0A192F] flex items-center gap-3">
                                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                            Live Global Shipments
                                        </h2>
                                        <button onClick={() => setActiveTab('loads')} className="text-[#1E3A8A] font-black text-[10px] uppercase tracking-widest hover:underline border border-gray-200 px-4 py-2 rounded-full">Explore All</button>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead className="bg-[#F8FAFC]">
                                                <tr>
                                                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">ID / Client</th>
                                                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Route Data</th>
                                                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Lifecycle</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {bookings.slice(0, 5).map((b, i) => (
                                                    <tr key={i} className="hover:bg-blue-50/20 transition-all cursor-default">
                                                        <td className="px-8 py-6">
                                                            <p className="font-extrabold text-[#1E3A8A] text-sm">{b.id}</p>
                                                            <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">{b.client || 'Guest'}</p>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <p className="font-bold text-gray-800 text-sm">{b.route}</p>
                                                            <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase">{b.vehicle}</p>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <span className={`inline-flex px-4 py-1.5 rounded-full text-[10px] font-black uppercase border shadow-sm ${getStatusStyle(b.status)}`}>
                                                                {b.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-8">
                                    <h2 className="text-xl font-black text-[#0A192F] mb-8 flex items-center gap-3">
                                        <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                                            <BarChart3 size={18} className="text-[#1E3A8A]" />
                                        </div>
                                        Signal Pulse
                                    </h2>
                                    <div className="space-y-8">
                                        {inquiries.filter((q: any) => q.status === 'New').slice(0, 3).map((q: any, i: number) => (
                                            <div key={`inq-${i}`} onClick={() => setActiveTab('inquiries')} className="flex gap-4 items-start group cursor-pointer hover:bg-gray-50 p-2 -ml-2 rounded-xl transition-all">
                                                <div className="mt-2 shrink-0 w-2.5 h-2.5 bg-blue-600 rounded-full animate-pulse shadow-[0_0_10px_rgba(30,58,138,0.4)]" />
                                                <div className="flex-1">
                                                    <p className="text-sm font-black text-[#0A192F] group-hover:text-[#1E3A8A] transition-colors leading-tight">Incoming inquiry: {q.name}</p>
                                                    <p className="text-[10px] text-gray-400 font-black uppercase mt-1.5 tracking-widest">{q.date}</p>
                                                </div>
                                            </div>
                                        ))}
                                        {payoutRequests.filter((r: any) => r.status === 'Pending Approval').slice(0, 3).map((r: any, i: number) => (
                                            <div key={`payout-${i}`} onClick={() => setActiveTab('payouts')} className="flex gap-4 items-start group cursor-pointer hover:bg-red-50 p-2 -ml-2 rounded-xl transition-all">
                                                <div className="mt-2 shrink-0 w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse shadow-[0_0_10px_rgba(220,38,38,0.4)]" />
                                                <div className="flex-1">
                                                    <p className="text-sm font-black text-[#0A192F] group-hover:text-red-700 transition-colors leading-tight">Payout review: {r.transporter}</p>
                                                    <p className="text-[10px] text-gray-400 font-black uppercase mt-1.5 tracking-widest">₹ {r.amount?.toLocaleString()}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="pt-8 mt-8 border-t border-gray-100 text-center">
                                        <button className="text-[10px] font-black text-gray-400 hover:text-[#1E3A8A] uppercase tracking-[0.2em] transition-all">Audit Trail HUB</button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'advance-approvals' && (
                            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700">
                                <div className="p-10 border-b border-gray-100 flex justify-between items-center bg-amber-50/10">
                                    <div>
                                        <h2 className="text-3xl font-black text-[#0A192F]">Advance Payment Requests</h2>
                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-2">Verify client screenshots and release bookings</p>
                                    </div>
                                    <div className="px-6 py-3 bg-amber-100 text-amber-700 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-amber-200">
                                        {adminWallet.pendingApprovals} Requests Pending
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-[#F8FAFC]">
                                            <tr>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Booking Info</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Stakeholders</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Payment Details</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Proof / Verification</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {bookings.filter(b => b.status === 'Advance Payment Pending Admin Approval').map((b, i) => (
                                                <tr key={i} className="hover:bg-amber-50/20 transition-all">
                                                    <td className="px-10 py-8">
                                                        <p className="font-black text-[#1E3A8A] text-lg tracking-tighter">{b.id}</p>
                                                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">{b.route}</p>
                                                        <p className="text-[9px] text-gray-400 font-bold mt-1 tracking-widest">{b.date}</p>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <div className="space-y-1">
                                                            <p className="text-sm font-black text-[#0A192F] flex items-center gap-2">
                                                                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span> Client: {b.clientName || b.client || 'Authorized Account'}
                                                            </p>
                                                            <p className="text-xs font-bold text-gray-500 flex items-center gap-2">
                                                                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full"></span> FleetPro Logistics
                                                            </p>
                                                            <p className="text-[10px] text-gray-400 font-black uppercase pl-3.5">Driver: Rahul (Assigned)</p>
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <p className="text-2xl font-black text-[#0A192F] tracking-tighter">₹ {(b.advance_amount || 0).toLocaleString()}</p>
                                                        <p className="text-[10px] text-gray-400 font-black uppercase mt-1">Total: ₹ {b.total_amount?.toLocaleString()}</p>
                                                        <p className="text-[9px] text-blue-600 font-black uppercase mt-1 tracking-widest">30% Advance Portion</p>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <div 
                                                            className="group relative w-20 h-28 bg-gray-100 rounded-xl overflow-hidden shadow-sm border border-gray-200 cursor-zoom-in"
                                                            onClick={() => setSelectedScreenshot(b.payment_screenshot || "https://api.dicebear.com/7.x/initials/svg?seed=PAYMENT&backgroundColor=059669&fontFamily=Arial&fontSize=40&bold=true")}
                                                        >
                                                            <img
                                                                src={b.payment_screenshot || "https://api.dicebear.com/7.x/initials/svg?seed=PAYMENT&backgroundColor=059669&fontFamily=Arial&fontSize=40&bold=true"}
                                                                className="w-full h-full object-cover transition-all"
                                                                alt="Screenshot"
                                                            />
                                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                                                                <span className="text-white text-[8px] font-black uppercase">View Full</span>
                                                            </div>
                                                        </div>
                                                        <p className="text-[9px] font-mono text-gray-400 mt-2">{b.payment_id || 'REF_GATEWAY_X8'}</p>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <div className="flex flex-col gap-2">
                                                            <button
                                                                onClick={() => handleApproveAdvance(b.id)}
                                                                className="w-full bg-green-600 text-white text-[10px] font-black py-3 rounded-xl hover:bg-green-700 shadow-xl shadow-green-200/50 uppercase tracking-widest transition-all"
                                                            > Approve Payment </button>
                                                            <button
                                                                onClick={() => {
                                                                    const reason = prompt("Enter rejection reason:");
                                                                    if (reason) handleRejectAdvance(b.id, reason);
                                                                }}
                                                                className="w-full bg-red-50 text-red-600 text-[10px] font-black py-3 rounded-xl hover:bg-red-100 uppercase tracking-widest transition-all"
                                                            > Reject Payment </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {bookings.filter(b => b.status === 'Advance Payment Pending Admin Approval').length === 0 && (
                                                <tr>
                                                    <td colSpan={5} className="py-32 text-center">
                                                        <div className="flex flex-col items-center">
                                                            <ShieldCheck size={48} className="text-gray-100 mb-4" />
                                                            <p className="text-gray-400 font-black uppercase tracking-widest text-xs">No pending advance requests</p>
                                                            <p className="text-[10px] text-gray-300 font-bold mt-1 tracking-widest italic">Signal Pulse Clean</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                                  </div>
                        )}
                        <div className="pb-10" />
                        {activeTab === 'payouts' && (

                            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-10 border-b border-gray-100 flex justify-between items-center bg-blue-50/10">
                                    <div>
                                        <h2 className="text-3xl font-black text-[#0A192F]">Transporter Payouts</h2>
                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-2">Review and approve balance settlements</p>
                                    </div>
                                    <div className="bg-red-50 text-red-600 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-red-100">
                                        {payoutRequests.filter(r => r.status === 'Pending Approval').length} Requests Pending
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-[#F8FAFC]">
                                            <tr>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Request ID</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Transporter</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount Value</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Generation Date</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status / Control</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {payoutRequests.map((r, i) => (
                                                <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-10 py-8 font-black text-[#1E3A8A] text-lg tracking-tighter">{r.id}</td>
                                                    <td className="px-10 py-8 font-black text-[#0A192F]">{r.transporter}</td>
                                                    <td className="px-10 py-8 font-black text-green-600 text-2xl tracking-tight">₹ {r.amount?.toLocaleString()}</td>
                                                    <td className="px-10 py-8 font-bold text-gray-400 text-sm whitespace-nowrap">{r.date}</td>
                                                    <td className="px-10 py-8">
                                                        {r.status === 'Pending Approval' ? (
                                                            <div className="flex gap-3">
                                                                <button
                                                                    onClick={() => handlePayoutAction(r.id, 'Approve')}
                                                                    className="bg-green-600 text-white text-[10px] font-black px-6 py-3.5 rounded-xl hover:bg-green-700 shadow-xl shadow-green-200 uppercase tracking-widest transition-all"
                                                                > Approve </button>
                                                                <button
                                                                    onClick={() => handlePayoutAction(r.id, 'Reject')}
                                                                    className="bg-red-50 text-red-600 text-[10px] font-black px-6 py-3.5 rounded-xl hover:bg-red-100 uppercase tracking-widest transition-all"
                                                                > Reject </button>
                                                            </div>
                                                        ) : (
                                                            <span className={`text-[10px] font-black uppercase px-6 py-2.5 rounded-full border-2 ${getStatusStyle(r.status)}`}>
                                                                {r.status}
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {activeTab === 'sos' && (
                            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700">
                                <div className="p-10 border-b border-gray-100 flex justify-between items-center bg-red-50/10">
                                    <div>
                                        <h2 className="text-3xl font-black text-[#0A192F] italic uppercase tracking-tighter">SOS COMMAND CENTER</h2>
                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-2">Active Emergency Response & Safety Monitoring</p>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="px-6 py-3 bg-red-50 text-red-600 rounded-2xl text-[10px] items-center flex flex-col font-black uppercase tracking-widest border border-red-100 shadow-sm">
                                            <span className="text-xl text-red-600 mb-1">{sosAlerts.filter(s => s.status === 'active').length}</span> <span className="text-[8px]">ACTIVE ALERTS</span>
                                        </div>
                                        <div className="px-6 py-3 bg-green-50 text-green-600 rounded-2xl text-[10px] items-center flex flex-col font-black uppercase tracking-widest border border-green-100 shadow-sm">
                                            <span className="text-xl text-green-600 mb-1">{sosAlerts.filter(s => s.status === 'resolved').length}</span> <span className="text-[8px]">RESOLVED</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-10 space-y-6 bg-gray-50/30 min-h-[400px]">
                                    {sosAlerts.length === 0 && (
                                        <div className="flex flex-col items-center justify-center p-20 text-gray-300">
                                            <ShieldCheck size={48} className="mb-4 text-green-200" />
                                            <p className="font-black uppercase tracking-widest mt-2">No emergency signals detected.</p>
                                        </div>
                                    )}
                                    {sosAlerts.map((alert, i) => alert.status === 'active' ? (
                                        <div key={i} className="bg-white border text-center md:text-left border-red-300 rounded-[2rem] p-6 flex flex-col md:flex-row items-center justify-between shadow-[0_4px_20px_rgba(239,68,68,0.1)] hover:shadow-[0_4px_25px_rgba(239,68,68,0.15)] transition-all">
                                            <div className="flex items-center gap-6 mb-4 md:mb-0">
                                                <div className="w-16 h-16 bg-red-400 text-white rounded-2xl flex items-center justify-center animate-pulse shadow-lg flex-shrink-0">
                                                    <AlertCircle size={32} />
                                                </div>
                                                <div>
                                                    <h3 className="text-xl font-black text-[#0A192F] flex items-center gap-2">
                                                        Emergency Signal Detected <span className="bg-red-100 text-red-600 text-[8px] px-2 py-0.5 rounded-full border border-red-200 uppercase tracking-widest">Critical</span>
                                                    </h3>
                                                    <p className="text-sm font-bold text-[#1E3A8A] mt-1">Driver: {alert.driver} • Trip: {alert.trip}</p>
                                                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-2 flex items-center gap-1.5">
                                                        <MapPin size={12} className="text-blue-500" /> {alert.location}
                                                    </p>
                                                    <p className="text-[9px] text-gray-400 font-black mt-1">{alert.timestamp}</p>
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap gap-3">
                                                <button onClick={() => handleSosAction(alert.id, 'Contact')} className="bg-[#0A192F] text-white text-[10px] font-black px-6 py-3.5 rounded-xl flex items-center gap-2 uppercase tracking-widest hover:bg-blue-900 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5">
                                                    <PhoneCall size={14} /> Contact Driver
                                                </button>
                                                <button onClick={() => handleSosAction(alert.id, 'Track')} className="bg-blue-50 text-blue-600 border border-blue-100 text-[10px] font-black px-6 py-3.5 rounded-xl flex items-center gap-2 uppercase tracking-widest hover:bg-blue-100 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5">
                                                    <Navigation size={14} /> Track on Map
                                                </button>
                                                <button onClick={() => handleSosAction(alert.id, 'Resolve')} className="bg-green-500 text-white text-[10px] font-black px-6 py-3.5 rounded-xl uppercase tracking-widest shadow-lg shadow-green-500/30 hover:bg-green-600 transition-all hover:-translate-y-0.5">
                                                    Mark as Resolved
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div key={i} className="bg-white border text-center md:text-left border-gray-200 rounded-[2rem] p-6 flex flex-col md:flex-row items-center justify-between opacity-70 hover:opacity-100 transition-all">
                                            <div className="flex items-center gap-6 mb-4 md:mb-0">
                                                <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-2xl flex items-center justify-center flex-shrink-0">
                                                    <AlertCircle size={32} />
                                                </div>
                                                <div>
                                                    <h3 className="text-xl font-bold text-[#0A192F]">Emergency Signal Detected</h3>
                                                    <p className="text-sm font-bold text-gray-500 mt-1">Driver: {alert.driver} • Trip: {alert.trip}</p>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-2 flex items-center gap-1.5">
                                                        <MapPin size={12} className="text-gray-400" /> {alert.location}
                                                    </p>
                                                    <p className="text-[9px] text-gray-400 font-black mt-1">{alert.timestamp}</p>
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap gap-3">
                                                <button onClick={() => handleSosAction(alert.id, 'Contact')} className="bg-gray-100 text-gray-500 text-[10px] font-black px-6 py-3.5 rounded-xl flex items-center gap-2 uppercase tracking-widest hover:bg-gray-200 transition-all">
                                                    <PhoneCall size={14} /> Contact
                                                </button>
                                                <div className="bg-green-50 text-green-600 border border-green-200 text-[10px] font-black px-6 py-3.5 rounded-xl flex items-center gap-2 uppercase tracking-widest">
                                                    <ShieldCheck size={14} /> Safe & Resolved
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'loads' && (
                            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-10 border-b border-gray-100 bg-[#F8FAFC]">
                                    <h2 className="text-3xl font-black text-[#0A192F]">Live Logistics Monitor</h2>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1.5 italic">Real-time Global Shipment Command Terminal</p>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-[#F8FAFC]">
                                            <tr>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Consignment ID</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Logistics Path</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Operational Hub</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {bookings.map((b, i) => (
                                                <tr key={i} className="hover:bg-blue-50/30 transition-all group">
                                                    <td className="px-10 py-8">
                                                        <p className="font-black text-[#1E3A8A] text-lg tracking-tighter">{b.id}</p>
                                                        <p className="text-[10px] text-gray-400 font-black uppercase mt-1.5">{b.client || 'Authorized Account'}</p>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <div className="flex flex-col">
                                                            <p className="font-black text-[#0A192F] text-sm">{b.route}</p>
                                                            <div className="flex gap-2 mt-2">
                                                                <span className="text-[9px] bg-gray-100 px-2 py-0.5 rounded text-gray-500 font-black uppercase tracking-tighter">{b.vehicle}</span>
                                                                {b.driver && (
                                                                    <span className="text-[9px] bg-blue-100 px-2 py-0.5 rounded text-blue-600 font-black uppercase tracking-tighter flex items-center gap-1">
                                                                        <Truck size={8} /> {b.driver}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {b.assignedAt && (
                                                                <p className="text-[8px] text-gray-400 font-bold mt-1.5 uppercase">Assigned: {b.assignedAt}</p>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <div className="flex items-center gap-6">
                                                            <span className={`px-4 py-2 rounded-full text-[10px] font-black uppercase border shadow-sm ${getStatusStyle(b.status)}`}>
                                                                {b.status}
                                                            </span>

                                                            <button
                                                                onClick={() => {
                                                                    setSelectedBookingForAssign(b);
                                                                    setAssignmentData({
                                                                        driverName: b.driver || '',
                                                                        driverPhone: b.driverPhone || '',
                                                                        vehicleNumber: b.vehicle || '',
                                                                        transporterName: b.transporter || ''
                                                                    });
                                                                    setIsAssignModalOpen(true);
                                                                }}
                                                                className="bg-white border border-[#0A192F] text-[#0A192F] text-[10px] font-black px-6 py-2.5 rounded-xl uppercase tracking-widest hover:bg-[#0A192F] hover:text-white transition-all shadow-sm active:scale-95"
                                                            >
                                                                Actions
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {activeTab === 'inquiries' && (
                            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-10 border-b border-gray-100 bg-blue-50/20">
                                    <h2 className="text-3xl font-black text-[#0A192F]">Contact Records Hub</h2>
                                    <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest mt-2">Manage lead acquisition signals and support leads</p>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-[#F8FAFC]">
                                            <tr>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Origin Source</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Signal Segment</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Resolution Hub</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {inquiries.length > 0 ? inquiries.map((q, i) => (
                                                <tr key={i} className="hover:bg-gray-50/80 transition-all">
                                                    <td className="px-10 py-8">
                                                        <p className="font-black text-[#1E3A8A] text-lg leading-none">{q.name}</p>
                                                        <p className="text-[10px] text-gray-400 font-bold lowercase mt-2">{q.email}</p>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <p className="text-xs text-gray-600 font-medium leading-relaxed italic border-l-4 border-blue-100 pl-4 py-1">"{q.message}"</p>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <button
                                                            onClick={() => handleInquiryAction(q.id)}
                                                            className={`text-[10px] font-black px-8 py-3 rounded-2xl uppercase tracking-widest transition-all ${q.status === 'New' ? 'bg-[#0A192F] text-white hover:bg-blue-600 active:scale-95 shadow-xl' : 'bg-green-100 text-green-700 border border-green-200 cursor-default'}`}
                                                        >
                                                            {q.status === 'New' ? 'Resolve Signal' : 'Signal Resolved'}
                                                        </button>
                                                    </td>
                                                </tr>
                                            )) : <tr className="text-center py-20"><td colSpan={3} className="py-20 text-gray-400 font-bold italic tracking-tighter">No active signals in gateway</td></tr>}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {activeTab === 'transporters' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {transporters.map((trp, i) => (
                                    <div key={i} className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:border-blue-300 transition-all duration-500 group">
                                        <div className="flex justify-between items-start mb-8">
                                            <div className="w-16 h-16 bg-[#0A192F] rounded-[1.5rem] flex items-center justify-center text-white shadow-xl transition-all group-hover:bg-blue-600 group-hover:rotate-12 duration-500">
                                                <Truck size={32} />
                                            </div>
                                            <div className="bg-amber-100 text-amber-700 px-5 py-2 rounded-2xl text-xs font-black flex items-center gap-2">
                                                {trp.rating} <span>★</span>
                                            </div>
                                        </div>
                                        <h3 className="text-2xl font-black text-[#0A192F] group-hover:text-blue-600 transition-colors mb-2">{trp.name}</h3>
                                        <p className="text-xs text-gray-400 font-black uppercase tracking-widest">{trp.fleet} Fleet Units • {trp.location}</p>
                                        <div className="mt-10 pt-8 border-t border-gray-50 flex justify-between items-center">
                                            <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase border-2 ${trp.status === 'Active' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>{trp.status}</span>
                                            <button className="text-blue-600 font-black text-[10px] uppercase hover:underline tracking-widest">Explore DB</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {activeTab === 'clients' && (
                            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-10 border-b border-gray-100 bg-[#0A192F]">
                                    <h2 className="text-3xl font-black text-white">Corporate Enterprise Terminal</h2>
                                    <p className="text-[10px] text-blue-300 font-black uppercase tracking-widest mt-2">Manage high-value portfolio accounts and revenue tracking</p>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-[#F8FAFC]">
                                            <tr>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Business Partner</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Activity Pulse</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Consolidated Spend</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Tier Level</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {clients.map((cli, i) => (
                                                <tr key={i} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-10 py-8">
                                                        <p className="font-black text-[#1E3A8A] text-lg tracking-tight leading-none">{cli.name}</p>
                                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-2">{cli.industry} Field</p>
                                                    </td>
                                                    <td className="px-10 py-8 font-black text-[#0A192F] text-sm">{cli.bookings} Orders Logged</td>
                                                    <td className="px-10 py-8 font-black text-2xl text-[#0A192F] tracking-tighter italic">{cli.spend}</td>
                                                    <td className="px-10 py-8">
                                                        <span className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase border-2 shadow-sm ${cli.status === 'Enterprise' ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]' : 'bg-white text-gray-400 border-gray-100 shadow-none'}`}>{cli.status}</span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                        {activeTab === 'payments' && (
                            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700">
                                <div className="p-10 border-b border-gray-100 flex justify-between items-center bg-blue-50/10">
                                    <div>
                                        <h2 className="text-3xl font-black text-[#0A192F]">Payment Audit Trail</h2>
                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-2">Full ledger of client payments and gateway IDs</p>
                                    </div>
                                    <button className="bg-[#0A192F] text-[#FBBF24] px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all">Export Report</button>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-[#F8FAFC]">
                                            <tr>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Job ID</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Gateway IDs</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Value</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Cycle Status</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {bookings.map((b, i) => (
                                                <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-10 py-8">
                                                        <p className="font-black text-[#1E3A8A] text-lg italic tracking-tight leading-none">{b.id}</p>
                                                        <p className="text-[10px] text-gray-400 font-black uppercase mt-2">{b.client}</p>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <p className="text-xs font-bold text-gray-800">Adv: {b.advance_transaction_id || '---'}</p>
                                                        <p className="text-xs font-bold text-gray-800">Set: {b.remaining_transaction_id || '---'}</p>
                                                    </td>
                                                    <td className="px-10 py-8 font-black text-[#0A192F] text-xl tracking-tighter">{b.amount}</td>
                                                    <td className="px-10 py-8">
                                                        <span className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.1em] border-2 shadow-sm ${b.payment_status === 'completed' ? 'bg-green-50 text-green-700 border-green-200 shadow-green-100' :
                                                            b.payment_status === 'partial' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                                                'bg-red-50 text-red-500 border-red-100'
                                                            }`}>
                                                        </span>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <button
                                                            onClick={async () => {
                                                                const updated = bookings.map((item) =>
                                                                    item.id === b.id ? { ...item, payment_status: 'completed', remaining_paid: true, remaining_transaction_id: 'CONFIRMED_' + Date.now().toString().slice(-4) } : item
                                                                );
                                                                setBookings(updated);
                                                                localStorage.setItem('vedanco_bookings', JSON.stringify(updated.filter(item => !item.id.startsWith('VED-'))));
                                                                
                                                                // Generate Invoice in DB
                                                                const newInvoice = await createInvoiceRecord({ ...b, remaining_paid: true });
                                                                if (newInvoice) {
                                                                    setInvoices(prev => [newInvoice, ...prev]);
                                                                }
                                                                
                                                                showToast('Verified: Payment confirmed for ' + b.id, 'success');
                                                            }}
                                                            disabled={b.payment_status === 'completed'}
                                                            className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border shadow-sm ${b.payment_status === 'completed'
                                                                ? 'bg-green-50 text-green-700 border-green-100 cursor-not-allowed'
                                                                : 'bg-[#FBBF24]/10 text-amber-700 hover:bg-[#FBBF24] hover:text-[#0A192F] border-[#FBBF24]/30'
                                                                }`}
                                                        >
                                                            {b.payment_status === 'completed' ? 'Fully Paid ✅' : 'Confirm 70% Payment'}
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                        {activeTab === 'invoices_mgmt' && (
                            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700">
                                <div className="p-10 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center bg-blue-50/10 gap-6">
                                    <div>
                                        <h2 className="text-3xl font-black text-[#0A192F]">Invoice Management</h2>
                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-2">Audit and export generated tax invoices</p>
                                    </div>
                                    <div className="flex gap-4 w-full md:w-auto">
                                        <div className="relative flex-1 md:w-64">
                                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                            <input 
                                                type="text" 
                                                placeholder="Search Trip ID..." 
                                                className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:border-blue-500 font-bold text-sm"
                                                value={invoiceSearch}
                                                onChange={(e) => setInvoiceSearch(e.target.value)}
                                            />
                                        </div>
                                        <button 
                                            onClick={() => alert('Exporting all invoices to CSV...')}
                                            className="px-6 py-3 bg-[#0A192F] text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-900 transition-all flex items-center gap-2 whitespace-nowrap"
                                        >
                                            <Download size={14} /> Export Report
                                        </button>
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-[#F8FAFC]">
                                            <tr>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Invoice / Trip</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Stakeholder</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Financials</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {invoices.filter(inv => inv.trip_id.toLowerCase().includes(invoiceSearch.toLowerCase())).map((inv, i) => (
                                                <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-10 py-8">
                                                        <p className="font-black text-[#1E3A8A] text-sm tracking-tight">{inv.id.slice(0, 8).toUpperCase()}</p>
                                                        <p className="text-[10px] text-gray-500 font-bold">Trip: {inv.trip_id}</p>
                                                        <p className="text-[8px] text-gray-400 font-bold uppercase mt-1">{new Date(inv.created_at).toLocaleDateString()}</p>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <p className="text-sm font-black text-[#0A192F]">{inv.client_id}</p>
                                                        <p className="text-[10px] text-gray-400 font-bold uppercase">Transporter: {inv.transporter_id?.slice(0, 10)}...</p>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <p className="font-black text-[#0A192F]">₹ {inv.total_amount?.toLocaleString()}</p>
                                                        <p className="text-[9px] text-gray-400 font-black uppercase">Tax: ₹ {inv.gst_amount?.toLocaleString()}</p>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase border-2 ${inv.status === 'paid' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                                                            {inv.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <button 
                                                            onClick={() => handleDownloadInvoice(inv)}
                                                            className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg transition-all"
                                                        >
                                                            <Download size={18} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {invoices.length === 0 && (
                                                <tr>
                                                    <td colSpan={5} className="py-20 text-center text-gray-400 font-bold uppercase tracking-widest">No invoices generated yet</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                        {activeTab === 'settings' && (
                            <div className="max-w-4xl bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-12 border-b border-gray-100 bg-[#F8FAFC]">
                                    <h2 className="text-4xl font-black text-[#0A192F] tracking-tight">Root Architecture</h2>
                                    <p className="text-xs text-gray-400 font-black uppercase mt-2 tracking-[0.2em] italic">Manage Global Business Constants and Rules</p>
                                </div>
                                <div className="p-12 space-y-12">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] ml-2">Base Multiplier (₹ / KM)</label>
                                            <input type="number" value={platformSettings.basePrice} className="w-full px-8 py-6 bg-gray-50 border-2 border-transparent rounded-[2rem] font-black font-mono outline-none focus:border-blue-500 focus:bg-white focus:shadow-2xl transition-all text-2xl text-[#0A192F]" />
                                        </div>
                                        <div className="space-y-4 text-center md:text-left">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] ml-2">App Revenue Share (%)</label>
                                            <input type="number" value={platformSettings.platformFee} className="w-full px-8 py-6 bg-gray-50 border-2 border-transparent rounded-[2rem] font-black font-mono outline-none focus:border-blue-500 focus:bg-white focus:shadow-2xl transition-all text-2xl text-[#0A192F]" />
                                        </div>
                                        <div className="space-y-4 text-center md:text-left border-2 border-blue-100 p-8 rounded-[2.5rem] bg-blue-50/30">
                                            <label className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] ml-2">Booking Advance (%)</label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    value={platformSettings.advancePercentage}
                                                    onChange={(e) => setPlatformSettings({ ...platformSettings, advancePercentage: parseInt(e.target.value) || 0 })}
                                                    className="w-full px-8 py-6 bg-white border-2 border-blue-200 rounded-[2rem] font-black font-mono outline-none focus:border-blue-500 focus:shadow-2xl transition-all text-2xl text-[#0A192F]"
                                                />
                                                <div className="absolute right-8 top-1/2 -translate-y-1/2 text-blue-300 font-black text-xl">%</div>
                                            </div>
                                            <p className="text-[9px] text-blue-400 font-bold uppercase mt-4 tracking-wider leading-relaxed">
                                                Client must pay this amount before the driver can start the shipment. Standard is 30%.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="pt-12 border-t border-gray-100 flex justify-end">
                                        <button
                                            onClick={() => {
                                                localStorage.setItem('vedanco_platform_settings', JSON.stringify(platformSettings));
                                                showToast('Global Architecture Updated');
                                            }}
                                            className="bg-[#0A192F] text-white font-black px-12 py-5 rounded-[2rem] shadow-2xl hover:bg-blue-600 hover:scale-105 transition-all text-sm uppercase tracking-widest"
                                        >
                                            Apply Global Constants
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Global Overlay for Toasts */}
            {toast && (
                <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className={`px-10 py-5 rounded-[2rem] shadow-2xl border backdrop-blur-3xl flex items-center gap-5 ${toast.type === 'success' ? 'bg-white border-green-100 text-green-800' : 'bg-white border-red-100 text-red-800'}`}>
                        <div className={`w-3.5 h-3.5 rounded-full ${toast.type === 'success' ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]' : 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]'} animate-pulse`} />
                        <span className="font-black text-sm uppercase tracking-tight">{toast.message}</span>
                    </div>
                </div>
            )}

            {/* Actions / Details Modal */}
            {isAssignModalOpen && selectedBookingForAssign && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-[#0A192F]/90 backdrop-blur-md" onClick={() => setIsAssignModalOpen(false)}></div>
                    <div className="relative bg-white rounded-[3rem] shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-300 border border-blue-100">
                        <div className="p-10 border-b border-gray-100 bg-blue-50/20">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-[#1E3A8A] rounded-2xl flex items-center justify-center text-white shadow-xl">
                                        <Package size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black text-[#0A192F] uppercase tracking-tighter italic leading-none">LOAD ACTIONS</h3>
                                        <p className="text-[10px] text-blue-600 font-extrabold uppercase tracking-[0.2em] mt-1">{selectedBookingForAssign.id}</p>
                                    </div>
                                </div>
                                <div className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase border shadow-sm ${getStatusStyle(selectedBookingForAssign.status)}`}>
                                    {selectedBookingForAssign.status}
                                </div>
                            </div>
                            
                            <div className="bg-white/50 border border-gray-100 p-4 rounded-2xl space-y-2">
                                <p className="text-[10px] font-black text-[#0A192F] uppercase tracking-widest leading-none">Route: <span className="text-blue-600 italic ml-2">{selectedBookingForAssign.route}</span></p>
                                <p className="text-[10px] font-black text-[#0A192F] uppercase tracking-widest leading-none">Vehicle Req: <span className="text-blue-600 italic ml-2">{selectedBookingForAssign.vehicle}</span></p>
                                <p className="text-[10px] font-black text-[#0A192F] uppercase tracking-widest leading-none">Client: <span className="text-blue-600 italic ml-2">{selectedBookingForAssign.client || 'Authorized Business'}</span></p>
                            </div>
                        </div>
                        
                        <div className="p-10 space-y-6 max-h-[50vh] overflow-y-auto">
                            {(selectedBookingForAssign.status === 'Advance Confirmed' || selectedBookingForAssign.status === 'Advance Paid' || selectedBookingForAssign.status === 'DRIVER_ASSIGNED') ? (
                                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                                    <div className="flex items-center gap-2 mb-2 p-3 bg-amber-50 rounded-xl border border-amber-100">
                                        <Truck size={14} className="text-amber-600" />
                                        <p className="text-[10px] font-black text-amber-700 uppercase tracking-widest">Driver Assignment Section</p>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 gap-5">
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-3">Transporter Entity</label>
                                            <input 
                                                type="text" 
                                                placeholder="e.g. Express Way Transporters"
                                                value={assignmentData.transporterName}
                                                readOnly={selectedBookingForAssign.status === 'DRIVER_ASSIGNED'}
                                                onChange={(e) => setAssignmentData({...assignmentData, transporterName: e.target.value})}
                                                className={`w-full px-6 py-4 rounded-[1.5rem] font-bold text-[#0A192F] outline-none transition-all ${selectedBookingForAssign.status === 'DRIVER_ASSIGNED' ? 'bg-gray-100 text-gray-400' : 'bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white'}`}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-3">Driver Identity</label>
                                            <input 
                                                type="text" 
                                                placeholder="e.g. Ranjeet Singh"
                                                value={assignmentData.driverName}
                                                readOnly={selectedBookingForAssign.status === 'DRIVER_ASSIGNED'}
                                                onChange={(e) => setAssignmentData({...assignmentData, driverName: e.target.value})}
                                                className={`w-full px-6 py-4 rounded-[1.5rem] font-bold text-[#0A192F] outline-none transition-all ${selectedBookingForAssign.status === 'DRIVER_ASSIGNED' ? 'bg-gray-100 text-gray-400' : 'bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white'}`}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-3">Driver Phone</label>
                                                <input 
                                                    type="tel" 
                                                    placeholder="9876543210"
                                                    value={assignmentData.driverPhone}
                                                    readOnly={selectedBookingForAssign.status === 'DRIVER_ASSIGNED'}
                                                    onChange={(e) => setAssignmentData({...assignmentData, driverPhone: e.target.value})}
                                                    className={`w-full px-6 py-4 rounded-[1.5rem] font-bold text-[#0A192F] outline-none transition-all ${selectedBookingForAssign.status === 'DRIVER_ASSIGNED' ? 'bg-gray-100 text-gray-400' : 'bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white'}`}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-3">Truck Number</label>
                                                <input 
                                                    type="text" 
                                                    placeholder="GJ 01 XX 0000"
                                                    value={assignmentData.vehicleNumber}
                                                    readOnly={selectedBookingForAssign.status === 'DRIVER_ASSIGNED'}
                                                    onChange={(e) => setAssignmentData({...assignmentData, vehicleNumber: e.target.value})}
                                                    className={`w-full px-6 py-4 rounded-[1.5rem] font-bold uppercase text-[#0A192F] outline-none transition-all ${selectedBookingForAssign.status === 'DRIVER_ASSIGNED' ? 'bg-gray-100 text-gray-400' : 'bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white'}`}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-10 bg-gray-50 rounded-[2rem] border border-dashed border-gray-200">
                                    <AlertCircle className="mx-auto text-gray-400 mb-4" size={32} />
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">No Operational Actions Required</p>
                                    <p className="text-[8px] text-gray-300 font-bold uppercase mt-2">Driver assignment is only available for Advance Confirmed loads</p>
                                </div>
                            )}
                        </div>

                        <div className="p-10 border-t border-gray-100 bg-gray-50/50 flex gap-4">
                            <button 
                                onClick={() => setIsAssignModalOpen(false)}
                                className="flex-1 px-6 py-4 bg-white border border-gray-200 text-gray-400 font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-gray-100 transition-all shadow-sm"
                            >
                                Close View
                            </button>
                            {(selectedBookingForAssign.status === 'Advance Confirmed' || selectedBookingForAssign.status === 'Advance Paid') && (
                                <button 
                                    onClick={handleAssignCrew}
                                    className="flex-[2] px-10 py-4 bg-[#0A192F] text-white font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-blue-600 shadow-2xl transition-all active:scale-95"
                                >
                                    Assign Driver & Dispatch Link
                                </button>
                            )}
                            {selectedBookingForAssign.status === 'DELIVERED' && (
                                <button 
                                    onClick={handleVerifyDelivery}
                                    className="flex-[2] px-10 py-4 bg-green-600 text-white font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-green-700 shadow-2xl transition-all active:scale-95"
                                >
                                    Verify Delivery & Proof
                                </button>
                            )}
                            {selectedBookingForAssign.status === 'VERIFIED' && (
                                <button 
                                    onClick={handleCompleteTrip}
                                    className="flex-[2] px-10 py-4 bg-blue-600 text-white font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-blue-700 shadow-2xl transition-all active:scale-95"
                                >
                                    Complete Cycle & Payout
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}



