'use client';
import Navbar from '@/components/Navbar';
import {
    Search,
    MapPin,
    CreditCard,
    Truck,
    CheckCircle2,
    ArrowRight,
    ShieldCheck,
    Smartphone
} from 'lucide-react';

export default function HowItWorks() {
    const steps = [
        {
            title: 'Search & Estimate',
            desc: 'Enter your pickup, drop locations and material details to get an instant AI-calculated price estimate.',
            icon: <Search className="w-8 h-8 text-blue-600" />,
            color: 'bg-blue-50'
        },
        {
            title: 'Select Service',
            desc: 'Choose from Full Truck Load (FTL) or JCB Equipment Rental based on your project requirements.',
            icon: <Truck className="w-8 h-8 text-amber-600" />,
            color: 'bg-amber-50'
        },
        {
            title: 'Secure Payment',
            desc: 'Pay safely via our Escrow system. We hold the payment and only release it after successful delivery.',
            icon: <ShieldCheck className="w-8 h-8 text-green-600" />,
            color: 'bg-green-50'
        },
        {
            title: 'Driver Allocation',
            desc: 'Our AI system automatically matches your load with the nearest verified transporter for instant dispatch.',
            icon: <Smartphone className="w-8 h-8 text-purple-600" />,
            color: 'bg-purple-50'
        }
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Navbar />

            {/* Header */}
            <section className="bg-gradient-to-r from-[#0A192F] to-[#1E3A8A] pt-32 pb-20 px-4 text-center">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6">
                        Logistics Made <span className="text-[#FBBF24]">Simple</span>
                    </h1>
                    <p className="text-xl text-blue-100">
                        Booking a truck or heavy machinery is now as easy as ordering food.
                        Follow these 4 simple steps to get started.
                    </p>
                </div>
            </section>

            {/* Steps Visualizer */}
            <section className="py-24 px-4 overflow-hidden">
                <div className="max-w-7xl mx-auto">
                    <div className="relative">
                        {/* Connecting line for desktop */}
                        <div className="absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-blue-100 via-[#FBBF24] to-blue-100 hidden lg:block -translate-y-1/2 z-0"></div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 relative z-10">
                            {steps.map((step, i) => (
                                <div key={i} className="group">
                                    <div className="bg-white rounded-[2.5rem] p-10 shadow-xl border border-gray-100 text-center relative hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
                                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-[#FBBF24] rounded-full flex items-center justify-center font-black text-[#0A192F] shadow-lg">
                                            {i + 1}
                                        </div>
                                        <div className={`${step.color} w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 group-hover:rotate-6 transition-transform`}>
                                            {step.icon}
                                        </div>
                                        <h3 className="text-xl font-extrabold text-[#0A192F] mb-4">{step.title}</h3>
                                        <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Detailed Breakdown */}
            <section className="py-24 bg-white px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                        <div className="space-y-8">
                            <h2 className="text-3xl md:text-5xl font-extrabold text-[#0A192F]">Why our process is better</h2>
                            <div className="space-y-6">
                                {[
                                    { t: 'Transparent Bidding', d: 'No hidden charges. The price you see is the price you pay.' },
                                    { t: 'Verified Ecosystem', d: 'Every driver and vehicle is KYC-verified by our safety team.' },
                                    { t: 'Digital Documentation', d: 'Auto-generated GST invoices and e-Way bills.' }
                                ].map((item, i) => (
                                    <div key={i} className="flex gap-4">
                                        <div className="shrink-0 w-6 h-6 mt-1">
                                            <CheckCircle2 className="text-green-500" />
                                        </div>
                                        <div>
                                            <h4 className="font-extrabold text-[#0A192F] text-lg">{item.t}</h4>
                                            <p className="text-gray-500">{item.d}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button className="bg-[#1E3A8A] text-white font-extrabold px-10 py-5 rounded-2xl flex items-center gap-3 shadow-xl hover:shadow-2xl transition-all">
                                Book Your First Load <ArrowRight size={20} />
                            </button>
                        </div>
                        <div className="relative">
                            <div className="bg-blue-600/10 absolute -inset-10 rounded-[4rem] blur-3xl"></div>
                            <img
                                src="https://images.unsplash.com/photo-1566576721346-d4a3b4eaad5b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                                alt="Mobile booking flow"
                                className="rounded-[3rem] shadow-2xl relative z-10"
                            />
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
