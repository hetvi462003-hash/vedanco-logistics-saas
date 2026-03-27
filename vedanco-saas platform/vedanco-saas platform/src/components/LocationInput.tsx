'use client';
import { useState, useEffect, useRef } from 'react';
import { MapPin, X } from 'lucide-react';
import { gujaratLocations } from '@/data/gujarat-locations';

interface LocationInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    icon?: React.ReactNode;
    required?: boolean;
}

export default function LocationInput({ value, onChange, placeholder, icon, required }: LocationInputProps) {
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (value.length > 1) {
            const filtered = gujaratLocations.filter(loc =>
                loc.toLowerCase().includes(value.toLowerCase())
            ).slice(0, 8);
            setSuggestions(filtered);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (loc: string) => {
        onChange(loc);
        setShowSuggestions(false);
    };

    return (
        <div className="relative w-full" ref={containerRef}>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    {icon || <MapPin className="text-[#1E3A8A]" size={20} />}
                </div>
                <input
                    type="text"
                    required={required}
                    placeholder={placeholder}
                    className="w-full pl-10 pr-10 py-3 bg-white text-gray-900 placeholder-gray-500 rounded-lg shadow-sm border border-gray-300 focus:ring-2 focus:ring-[#FBBF24] focus:border-transparent outline-none transition-all"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onFocus={() => value.length > 1 && setShowSuggestions(true)}
                />
                {value && (
                    <button
                        type="button"
                        onClick={() => onChange('')}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            {showSuggestions && suggestions.length > 0 && (
                <ul className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-2xl max-h-72 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-300 py-1">
                    {suggestions.map((loc, index) => {
                        const parts = loc.split(',');
                        const mainText = parts[0];
                        const subText = parts.slice(1).join(',').trim();

                        return (
                            <li
                                key={index}
                                onClick={() => handleSelect(loc)}
                                className="px-5 py-3.5 hover:bg-gray-50 cursor-pointer flex items-start gap-4 transition-all border-b last:border-b-0 border-gray-50 group hover:pl-6"
                            >
                                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 group-hover:bg-[#FBBF24]/10 transition-colors">
                                    <MapPin className="text-gray-400 group-hover:text-[#FBBF24] transition-colors" size={16} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-gray-800 leading-tight group-hover:text-[#1E3A8A] transition-colors">{mainText}</p>
                                    {subText && (
                                        <p className="text-[11px] text-gray-500 mt-1 font-medium">{subText}</p>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
