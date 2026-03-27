'use client';
import Navbar from '@/components/Navbar';
import {
    Truck,
    ShieldCheck,
    Warehouse,
    Package,
    Clock,
    CreditCard,
    BarChart,
    Navigation,
    CheckCircle2,
    ArrowRight
} from 'lucide-react';

export default function Services() {
    const mainServices = [
        {
            id: 'full-truck',
            title: 'Full Truck Load (FTL)',
            desc: 'Dedicated full truck transport for large shipments across India. Best for industrial and bulk requirements.',
            icon: <Truck className="w-10 h-10 text-blue-600" />,
            features: ['Real-time Tracking', 'Verified Drivers', 'Multi-city Drops'],
            image: "https://images.unsplash.com/photo-1519003722824-194d4455a60c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
        },
        {
            id: 'equipment-rental',
            title: 'Equipment Rental',
            desc: 'High-quality JCBs, Excavators, and Cranes on flexible rental plans. Best for construction and mining.',
            icon: <BarChart className="w-10 h-10 text-amber-600" />,
            features: ['Hourly Plans', 'Operator Included', 'Maintenance Support'],
            image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
        },
        {
            id: 'warehousing',
            title: 'Warehousing Solutions',
            desc: 'Secure and climate-controlled storage for your inventory. Multi-location hub points across major cities.',
            icon: <Warehouse className="w-10 h-10 text-green-600" />,
            features: ['24/7 Security', 'Inventory Management', 'Quality Checks'],
            image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
        },
        {
            id: 'retail-logistics',
            title: 'Retail & FMCG Logistics',
            desc: 'Tailored solutions for retailers and FMCG companies with emphasis on time-sensitive deliveries.',
            icon: <Package className="w-10 h-10 text-purple-600" />,
            features: ['Primary & Secondary', 'Zero Damage Policy', 'Priority Dispatch'],
            image: "https://images.unsplash.com/photo-1590247813693-5541d1c609fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
        }
    ];

    const valueAdds = [
        { title: 'Escrow Payments', desc: 'Secure 30/70 payment split released on delivery.', icon: <ShieldCheck /> },
        { title: 'AI Route Optim', desc: 'Predictive analytics for fastest and safest routes.', icon: <Navigation /> },
        { title: 'Instant Invoicing', desc: 'GST compliant invoices generated automatically.', icon: <CreditCard /> },
        { title: '24/7 Support', desc: 'Dedicated account managers for every shipment.', icon: <Clock /> }
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Navbar />

            {/* Hero Section */}
            <section className="bg-gradient-to-br from-[#0A192F] to-[#1E3A8A] pt-32 pb-24 px-4 text-center">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6">
                        Our <span className="text-[#FBBF24]">Services</span>
                    </h1>
                    <p className="text-xl text-blue-100 max-w-2xl mx-auto">
                        From heavy hauling to secure warehousing, we provide comprehensive logistics
                        solutions tailored to your business needs.
                    </p>
                </div>
            </section>

            {/* Main Services Grid */}
            <section className="py-24 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {mainServices.map((service, i) => (
                            <div key={i} className="bg-white rounded-[2rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100 group">
                                <div className="h-48 overflow-hidden relative">
                                    <img src={service.image} alt={service.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                                        <button className="text-white font-bold flex items-center gap-2 text-sm">
                                            Learn More <ArrowRight size={16} />
                                        </button>
                                    </div>
                                </div>
                                <div className="p-8">
                                    <div className="mb-6 p-4 bg-gray-50 rounded-2xl w-max group-hover:bg-[#FBBF24] transition-colors group-hover:rotate-6">
                                        {service.icon}
                                    </div>
                                    <h3 className="text-xl font-extrabold text-[#0A192F] mb-4">{service.title}</h3>
                                    <p className="text-gray-500 text-sm mb-6 leading-relaxed line-clamp-3">
                                        {service.desc}
                                    </p>
                                    <ul className="space-y-3">
                                        {service.features.map((feature, j) => (
                                            <li key={j} className="flex items-center gap-2 text-xs font-bold text-gray-700">
                                                <CheckCircle2 size={14} className="text-green-500" /> {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Technology Edge - "Why Our Services" */}
            <section className="py-24 bg-[#0A192F] relative overflow-hidden text-white">
                {/* Abstract background blobs */}
                <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 blur-[150px] opacity-10 -ml-48 -mt-48"></div>
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-400 blur-[150px] opacity-10 -mr-48 -mb-48"></div>

                <div className="max-w-7xl mx-auto px-4 relative z-10">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-extrabold mb-4">The Vedanco Advantage</h2>
                        <p className="text-blue-200">How we deliver more than just goods</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {valueAdds.map((add, i) => (
                            <div key={i} className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-[2rem] hover:bg-white/10 transition-colors group">
                                <div className="text-[#FBBF24] mb-6 group-hover:scale-110 transition-transform">
                                    {/* Clone lucide icon to set sizing */}
                                    {Object.assign({}, add.icon, { props: { size: 40 } })}
                                </div>
                                <h3 className="text-xl font-bold mb-3">{add.title}</h3>
                                <p className="text-blue-100/70 text-sm leading-relaxed">{add.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Industrial Focus Section */}
            <section className="py-24 px-4 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="bg-gradient-to-br from-[#F8FAFC] to-blue-50 rounded-[3rem] p-12 lg:p-20 overflow-hidden relative border border-gray-100 flex flex-col lg:flex-row items-center gap-16">
                        <div className="lg:w-1/2 space-y-8">
                            <h2 className="text-4xl font-extrabold text-[#0A192F]">Tailored for Heavy <br />Industrial Needs</h2>
                            <p className="text-lg text-gray-600 leading-relaxed">
                                We understand that moving industrial goods requires precision and heavy-duty
                                reliability. Our FTL services are designed specifically for the heavy
                                manufacturing sector.
                            </p>
                            <div className="space-y-4">
                                {['Taurus 10-22 Tyre Trucks', 'Containerized & Open Body', 'Hydraulic Platform Trailers'].map((item, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="bg-blue-600 w-2 h-2 rounded-full"></div>
                                        <span className="font-extrabold text-[#0A192F]">{item}</span>
                                    </div>
                                ))}
                            </div>
                            <button className="bg-[#1E3A8A] text-white font-extrabold px-10 py-5 rounded-2xl shadow-xl hover:shadow-2xl transition-all scale-100 hover:scale-105">
                                Download Service PDF
                            </button>
                        </div>
                        <div className="lg:w-1/2">
                            <div className="relative">
                                <div className="absolute inset-0 bg-blue-600 opacity-20 blur-[80px] -z-10"></div>
                                <img
                                    src="https://images.unsplash.com/photo-1586864387917-f67bb9409893?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                                    alt="Industrial Logistics"
                                    className="rounded-[2rem] shadow-2xl skew-y-3 hover:skew-y-0 transition-all duration-500"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact CTA */}
            <section className="py-24 px-4 text-center">
                <div className="bg-[#1E3A8A] max-w-5xl mx-auto rounded-[3rem] py-16 px-8 shadow-2xl shadow-blue-900/40">
                    <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6">Need a custom quote?</h2>
                    <p className="text-blue-100 text-xl mb-10 max-w-2xl mx-auto">
                        Our logistics experts are ready to design a solution for your specific requirements.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button className="bg-[#FBBF24] text-[#0A192F] font-black text-lg px-12 py-5 rounded-2xl shadow-lg hover:bg-white transition-all">
                            Request a Consultation
                        </button>
                        <button className="bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold text-lg px-12 py-5 rounded-2xl hover:bg-white/20 transition-all">
                            Call Support
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}
