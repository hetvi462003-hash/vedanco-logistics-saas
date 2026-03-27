'use client';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import {
    MapPin,
    Phone,
    Mail,
    MessageSquare,
    Send,
    Clock,
    Linkedin,
    Facebook,
    Twitter,
    CheckCircle2,
    ArrowUpRight
} from 'lucide-react';

export default function Contact() {
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: 'New Booking Inquiry',
        message: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // Save to LocalStorage for Admin
        const newInquiry = {
            id: `INQ-${Date.now().toString().slice(-6)}`,
            ...formData,
            date: new Date().toLocaleDateString('en-IN'),
            status: 'New'
        };

        const existing = JSON.parse(localStorage.getItem('vedanco_inquiries') || '[]');
        localStorage.setItem('vedanco_inquiries', JSON.stringify([newInquiry, ...existing]));

        // Simulate API call
        await new Promise(r => setTimeout(r, 1500));
        setLoading(false);
        setSubmitted(true);
        setFormData({ name: '', email: '', phone: '', subject: 'New Booking Inquiry', message: '' });
    };

    const offices = [
        { title: 'Corporate Office', address: '12th Floor, Trade Center, BKC, Mumbai - 400051', city: 'Mumbai', email: 'corporate@vedanco.com' },
        { title: 'Regional Hub', address: 'Plot no. 45, Sector 18, Gurugram, Haryana - 122001', city: 'Delhi NCR', email: 'north@vedanco.com' },
        { title: 'Logistics Park', address: 'SIDCO Industrial Estate, Ambattur, Chennai - 600058', city: 'Chennai', email: 'south@vedanco.com' }
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Navbar />

            {/* Hero Contact Header */}
            <section className="bg-gradient-to-r from-[#0A192F] to-[#1E3A8A] pt-32 pb-48 px-4 text-center">
                <div className="max-w-4xl mx-auto">
                    <div className="inline-block bg-[#FBBF24]/20 border border-[#FBBF24]/30 text-[#FBBF24] px-4 py-1 rounded-full text-xs font-bold tracking-widest uppercase mb-6">
                        Contact Us
                    </div>
                    <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6">
                        Let's Start a <span className="text-[#FBBF24]">Conversation</span>
                    </h1>
                    <p className="text-xl text-blue-100/80 max-w-2xl mx-auto">
                        Our logistics experts are always on standby to help you move your business forward.
                    </p>
                </div>
            </section>

            {/* Contact Grid Section */}
            <section className="py-20 px-4">
                <div className="max-w-7xl mx-auto -mt-40">
                    <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-gray-100 grid grid-cols-1 lg:grid-cols-5">

                        {/* Contact Info (Left Sidebar) */}
                        <div className="lg:col-span-2 bg-[#0A192F] p-10 md:p-16 text-white relative overflow-hidden">
                            {/* Background accent */}
                            <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-600 rounded-full blur-[120px] opacity-20 -mr-32 -mb-32"></div>

                            <h2 className="text-3xl font-extrabold mb-8 relative z-10">Direct Contact</h2>

                            <div className="space-y-10 relative z-10">
                                <div className="flex gap-6">
                                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                                        <Phone className="text-[#FBBF24]" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-blue-300 text-sm font-medium uppercase tracking-wider mb-1">Call Us</p>
                                        <p className="text-xl font-bold">+91 98765 43210</p>
                                        <p className="text-xs text-blue-300/60 mt-1">Mon-Sat, 9am - 8pm IST</p>
                                    </div>
                                </div>

                                <div className="flex gap-6">
                                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                                        <Mail className="text-[#FBBF24]" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-blue-300 text-sm font-medium uppercase tracking-wider mb-1">Email Support</p>
                                        <p className="text-xl font-bold">support@vedanco.com</p>
                                        <p className="text-xs text-blue-300/60 mt-1">Expected reply in 2 hours</p>
                                    </div>
                                </div>

                                <div className="flex gap-6">
                                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                                        <MessageSquare className="text-[#FBBF24]" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-blue-300 text-sm font-medium uppercase tracking-wider mb-1">Live Chat</p>
                                        <p className="text-xl font-bold">WhatsApp Business</p>
                                        <p className="text-xs text-blue-300/60 mt-1">Instant support on active loads</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-20 pt-10 border-t border-white/10 flex items-center gap-6 relative z-10">
                                <p className="font-bold text-sm text-blue-300">Follow us:</p>
                                <div className="flex gap-4">
                                    {[Linkedin, Facebook, Twitter].map((Icon, i) => (
                                        <a key={i} href="#" className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center hover:bg-[#FBBF24] hover:text-[#0A192F] transition-all">
                                            <Icon size={18} />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Contact Form (Right Panel) */}
                        <div className="lg:col-span-3 p-10 md:p-16 bg-white">
                            {submitted ? (
                                <div className="h-full flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-500">
                                    <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6">
                                        <CheckCircle2 className="text-green-500 w-12 h-12" />
                                    </div>
                                    <h2 className="text-3xl font-extrabold text-[#0A192F] mb-4">Message Received!</h2>
                                    <p className="text-gray-500 max-w-sm mb-8">
                                        Thank you for reaching out. One of our logistics experts will contact you within the next 2 hours.
                                    </p>
                                    <button
                                        onClick={() => setSubmitted(false)}
                                        className="bg-[#1E3A8A] text-white font-extrabold px-10 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all"
                                    >
                                        Send Another Message
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-8">
                                    <h2 className="text-3xl font-extrabold text-[#0A192F]">Send a Message</h2>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-extrabold text-[#0A192F]">Full Name</label>
                                            <input
                                                required
                                                type="text"
                                                placeholder="Enter your full name"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-extrabold text-[#0A192F]">Email Address</label>
                                            <input
                                                required
                                                type="email"
                                                placeholder="Enter your email address"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-extrabold text-[#0A192F]">Phone Number</label>
                                            <input
                                                required
                                                type="tel"
                                                placeholder="Enter your phone number"
                                                value={formData.phone}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-extrabold text-[#0A192F]">Subject</label>
                                            <select
                                                value={formData.subject}
                                                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium cursor-pointer"
                                            >
                                                <option>New Booking Inquiry</option>
                                                <option>Corporate Partnership</option>
                                                <option>Driver/Transporter Query</option>
                                                <option>Payment/GST Issue</option>
                                                <option>Other</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-extrabold text-[#0A192F]">Your Message</label>
                                        <textarea
                                            required
                                            placeholder="Tell us about your requirements..."
                                            rows={5}
                                            value={formData.message}
                                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                            className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium resize-none"
                                        ></textarea>
                                    </div>

                                    <button
                                        disabled={loading}
                                        type="submit"
                                        className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0A192F] font-black text-lg py-5 rounded-2xl shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-3 disabled:opacity-70"
                                    >
                                        {loading ? (
                                            <span className="animate-spin w-6 h-6 border-b-2 border-[#0A192F] rounded-full"></span>
                                        ) : (
                                            <>Send Message <Send size={20} /></>
                                        )}
                                    </button>
                                    <p className="text-xs text-center text-gray-400">By sending this message, you agree to our Privacy Policy.</p>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Office Locations */}
            <section className="py-24 px-4 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-extrabold text-[#0A192F] mb-4">Our Presence</h2>
                        <p className="text-gray-500">Visit our regional hubs for physical verification and cargo discussions.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {offices.map((office, i) => (
                            <div key={i} className="bg-[#F8FAFC] border border-gray-100 p-8 rounded-[2rem] hover:shadow-xl transition-all group">
                                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-6 group-hover:bg-[#1E3A8A] transition-colors">
                                    <MapPin className="text-[#1E3A8A] group-hover:text-white transition-colors" size={24} />
                                </div>
                                <h3 className="text-xl font-extrabold text-[#0A192F] mb-2">{office.title}</h3>
                                <p className="text-gray-600 text-sm mb-6 leading-relaxed">{office.address}</p>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">{office.city}</span>
                                    <a href={`mailto:${office.email}`} className="text-gray-400 hover:text-[#1E3A8A] transition-colors">
                                        <ArrowUpRight size={20} />
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ Link / Quick Support */}
            <section className="py-24 px-4 bg-[#F8FAFC]">
                <div className="max-w-4xl mx-auto bg-white rounded-[2.5rem] p-10 md:p-16 border border-gray-100 flex flex-col md:flex-row items-center gap-10 text-center md:text-left">
                    <div className="shrink-0 w-24 h-24 bg-amber-50 rounded-full flex items-center justify-center">
                        <Clock className="text-amber-500 w-12 h-12" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-extrabold text-[#0A192F] mb-2">Need a faster response?</h3>
                        <p className="text-gray-500 mb-6">Our help center has answers to 90% of your shipping and billing queries. Check it out now.</p>
                        <button className="text-[#1E3A8A] font-extrabold flex items-center gap-2 hover:gap-4 transition-all">
                            Go to Help Center <ArrowUpRight size={20} />
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}
