'use client';
import Navbar from '@/components/Navbar';
import { ShieldCheck, Target, Users, Award, TrendingUp, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function About() {
    const router = useRouter();
    const stats = [
        { label: 'Active Clients', value: '500+', icon: <Users className="text-blue-600" /> },
        { label: 'Cities Covered', value: '150+', icon: <Target className="text-red-500" /> },
        { label: 'Deliveries Made', value: '10K+', icon: <TrendingUp className="text-green-500" /> },
        { label: 'Satisfaction', value: '99%', icon: <Heart className="text-pink-500" /> }
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Navbar />

            {/* Hero Header */}
            <section className="bg-gradient-to-r from-[#0A192F] to-[#1E3A8A] pt-32 pb-20 px-4 text-center">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6">
                        Revolutionizing Logistics <br />
                        <span className="text-[#FBBF24]">with Technology</span>
                    </h1>
                    <p className="text-xl text-blue-100 leading-relaxed">
                        Vedanco Logistics is building India's most trusted and transparent supply chain ecosystem,
                        combining deep industry expertise with cutting-edge technology.
                    </p>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 px-4">
                <div className="max-w-7xl mx-auto -mt-24">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                        {stats.map((stat, i) => (
                            <div key={i} className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 text-center transform hover:-translate-y-2 transition-all duration-300">
                                <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    {stat.icon}
                                </div>
                                <h3 className="text-3xl font-extrabold text-[#0A192F] mb-1">{stat.value}</h3>
                                <p className="text-gray-500 font-medium">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Our Story */}
            <section className="py-20 px-4">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div className="relative">
                        <div className="rounded-[2.5rem] overflow-hidden shadow-2xl">
                            <img
                                src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                                alt="Warehouse logistics"
                                className="w-full h-auto"
                            />
                        </div>
                        <div className="absolute -bottom-10 -right-10 bg-[#FBBF24] p-10 rounded-[2rem] hidden md:block shadow-xl">
                            <Award className="text-[#0A192F] w-12 h-12 mb-2" />
                            <p className="text-[#0A192F] font-extrabold text-xl">Award Winning <br />Service</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="inline-block bg-blue-100 text-[#1E3A8A] px-4 py-1.5 rounded-full text-sm font-bold tracking-wider uppercase">
                            Our Journey
                        </div>
                        <h2 className="text-4xl font-extrabold text-[#0A192F]">Built on Trust, Driven by <span className="text-blue-600">Innovation</span></h2>
                        <p className="text-lg text-gray-600 leading-relaxed italic">
                            "We started with a simple vision: to make logistics pain-free for every business in India."
                        </p>
                        <p className="text-lg text-gray-600 leading-relaxed">
                            Vedanco was founded in 2024 to solve the deep fragmentation in the Indian logistics market.
                            By introducing real-time tracking, escrow-protected payments, and an AI-driven dispatch system,
                            we've transformed the traditional way of moving goods.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                            <div className="flex gap-4">
                                <div className="shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                    <ShieldCheck className="text-green-600 w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-[#0A192F]">Reliability First</h4>
                                    <p className="text-sm text-gray-500">Every truck and driver undergoes a rigorous verification process.</p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                    <TrendingUp className="text-blue-600 w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-[#0A192F]">Scalability</h4>
                                    <p className="text-sm text-gray-500">Handling everything from single loads to enterprise-level supply chains.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Vision & Mission */}
            <section className="py-24 bg-[#0A192F] text-white">
                <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="bg-white/5 backdrop-blur-md p-10 rounded-[2rem] border border-white/10 hover:border-[#FBBF24]/50 transition-all">
                        <h3 className="text-4xl font-extrabold text-[#FBBF24] mb-6">Our Mission</h3>
                        <p className="text-xl text-blue-100 leading-relaxed mb-8">
                            To empower businesses by providing seamless, affordable, and highly secure logistics solutions
                            through a digitized network of high-quality transporters.
                        </p>
                        <ul className="space-y-4">
                            {['Transparency in Pricing', 'Tech-Enabled Operations', 'Safety of Every Load'].map((item, i) => (
                                <li key={i} className="flex items-center gap-3">
                                    <div className="w-2 h-2 bg-[#FBBF24] rounded-full"></div>
                                    <span className="font-medium text-lg">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="flex flex-col justify-center">
                        <h3 className="text-3xl font-bold mb-4">India's Logistics Backbone</h3>
                        <p className="text-lg text-blue-200 leading-relaxed mb-8">
                            We're not just moving trucks; we're moving the economy. Vedanco is committed to reducing
                            India's logistics cost, which is currently significantly higher than global benchmarks.
                        </p>
                        <div className="bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] p-0.5 rounded-2xl">
                            <div className="bg-[#0A192F] p-8 rounded-2xl">
                                <div className="text-5xl font-black text-[#FBBF24] mb-2">100%</div>
                                <div className="text-xl font-bold">Reliability Commitment</div>
                                <p className="text-blue-200 mt-2">Zero-compromise on safety and time-sensitive deliveries.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Team CTA */}
            <section className="py-20 px-4 text-center">
                <div className="max-w-3xl mx-auto space-y-8">
                    <h2 className="text-4xl font-extrabold text-[#0A192F]">Want to work with us?</h2>
                    <p className="text-xl text-gray-600">
                        We're always looking for transport partners and ambitious talent to join our mission.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <button
                            onClick={() => router.push('/register')}
                            className="bg-[#1E3A8A] text-white font-bold px-10 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all transform active:scale-95"
                        >
                            Become a Partner
                        </button>
                        <button
                            onClick={() => router.push('/contact')}
                            className="border-2 border-[#1E3A8A] text-[#1E3A8A] font-bold px-10 py-4 rounded-xl hover:bg-white transition-all transform active:scale-95"
                        >
                            Contact Us
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}
