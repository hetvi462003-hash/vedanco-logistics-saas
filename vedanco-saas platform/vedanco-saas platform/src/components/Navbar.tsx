'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Phone, ChevronDown } from 'lucide-react';

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    const isActive = (path: string) => {
        // Simple exact match for most routes
        if (pathname === path) return true;
        // Dashboard could have sub-routes
        if (path !== '/' && pathname?.startsWith(path)) return true;
        return false;
    };

    return (
        <nav className="bg-[#0A192F] text-white shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20 items-center">
                    <div className="flex-shrink-0 flex items-center">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="bg-[#FBBF24] p-2 rounded-lg">
                                <svg className="w-8 h-8 text-[#0A192F]" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M20,8h-3V4c0-1.1-0.9-2-2-2H4C2.9,2,2,2.9,2,4v10h2c0,1.66,1.34,3,3,3s3-1.34,3-3h6c0,1.66,1.34,3,3,3s3-1.34,3-3h2v-5 L20,8z M7,15c-0.55,0-1-0.45-1-1s0.45-1,1-1s1,0.45,1,1S7.55,15,7,15z M19,15c-0.55,0-1-0.45-1-1s0.45-1,1-1s1,0.45,1,1S19.55,15,19,15z M19.5,9.5l-1.96,2.5H15V9.5H19.5z" />
                                </svg>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xl font-bold leading-none tracking-wide text-white">VEDANCO</span>
                                <span className="text-xs font-medium tracking-widest text-[#FBBF24]">LOGISTICS</span>
                            </div>
                        </Link>
                    </div>

                    <div className="hidden md:flex items-center space-x-6">
                        <Link href="/" className={`hover:text-[#FBBF24] transition-colors ${isActive('/') ? 'border-b-2 border-[#FBBF24] pb-1' : ''}`}>Home</Link>
                        <Link href="/dashboard" className={`hover:text-[#FBBF24] transition-colors ${isActive('/dashboard') ? 'border-b-2 border-[#FBBF24] pb-1' : ''}`}>My Bookings</Link>

                        <Link href="/about" className={`hover:text-[#FBBF24] transition-colors ${isActive('/about') ? 'border-b-2 border-[#FBBF24] pb-1' : ''}`}>About Us</Link>
                        <Link href="/services" className={`hover:text-[#FBBF24] transition-colors ${isActive('/services') ? 'border-b-2 border-[#FBBF24] pb-1' : ''}`}>Services</Link>
                        <Link href="/contact" className={`hover:text-[#FBBF24] transition-colors ${isActive('/contact') ? 'border-b-2 border-[#FBBF24] pb-1' : ''}`}>Contact</Link>
                    </div>

                    <div className="hidden md:flex items-center space-x-4">
                        <a href="tel:+919876543210" className="flex items-center gap-2 bg-[#FBBF24]/10 hover:bg-[#FBBF24]/20 text-[#FBBF24] px-4 py-2 rounded-full transition-colors border border-[#FBBF24]/30">
                            <Phone size={18} />
                            <span className="font-semibold">+91 98765 43210</span>
                        </a>
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        <button onClick={() => setIsOpen(!isOpen)} className="text-gray-300 hover:text-white">
                            {isOpen ? <X size={28} /> : <Menu size={28} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden bg-[#0F294F] px-4 pt-2 pb-6 space-y-1 border-t border-white/10 animate-in slide-in-from-top-4 duration-300">
                    <Link href="/" onClick={() => setIsOpen(false)} className="block px-3 py-3 rounded-xl font-bold text-white bg-[#1E3A8A]">Home</Link>
                    <Link href="/dashboard" onClick={() => setIsOpen(false)} className="block px-3 py-3 rounded-xl font-bold text-gray-300 hover:text-white hover:bg-white/5 transition-all">My Bookings</Link>



                    <div className="h-px bg-white/10 my-4" />

                    <Link href="/about" onClick={() => setIsOpen(false)} className="block px-3 py-3 rounded-xl font-bold text-gray-300 hover:text-white hover:bg-white/5 transition-all">About Us</Link>
                    <Link href="/services" onClick={() => setIsOpen(false)} className="block px-3 py-3 rounded-xl font-bold text-gray-300 hover:text-white hover:bg-white/5 transition-all">Services</Link>
                    <Link href="/contact" onClick={() => setIsOpen(false)} className="block px-3 py-3 rounded-xl font-bold text-gray-300 hover:text-white hover:bg-white/5 transition-all">Contact</Link>

                    <div className="pt-6">
                        <a href="tel:+919876543210" className="flex items-center justify-center gap-3 bg-[#FBBF24] text-[#0A192F] px-6 py-4 rounded-2xl font-black shadow-lg">
                            <Phone size={20} />
                            <span>CALL SUPPORT</span>
                        </a>
                    </div>
                </div>
            )}

        </nav>
    );
}
