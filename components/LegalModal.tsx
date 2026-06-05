
import React from 'react';

export type LegalType =
    | 'privacy' | 'safety' | 'legal'
    | 'verified_stays' | 'student_housing' | 'professional_living' | 'coliving_spaces'
    | 'help_center' | 'safety_security' | 'pricing_guide' | 'partner_with_us';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    type: LegalType;
}

const LegalModal: React.FC<Props> = ({ isOpen, onClose, type }) => {
    if (!isOpen) return null;

    const contentMap = {
        privacy: {
            title: "Privacy Protocol",
            icon: "fa-lock-shield",
            sections: [
                { heading: "Data Encryption", text: "All user data, including personal identifiers and banking information, is encrypted using AES-256 protocols." },
                { heading: "Anonymized Analytics", text: "We collect behavior patterns to improve residency experience, but all data is anonymized." },
                { heading: "User Autonomy", text: "You have the absolute authority to request a full wipe of your digital footprint from our servers at any time." }
            ]
        },
        safety: {
            title: "Safety Chain",
            icon: "fa-shield-halved",
            sections: [
                { heading: "Residency Verification", text: "Every property undergoes a 50-point physical verification check before being listed." },
                { heading: "Emergency Network", text: "24/7 access to the RoomSure Support Network for any safety concerns or emergencies." },
                { heading: "Secure Ledger", text: "Payments are held in a secure escrow 'Safety Ledger' and only released after successful move-in." }
            ]
        },
        legal: {
            title: "Legal Terms",
            icon: "fa-gavel",
            sections: [
                { heading: "Residency Agreement", text: "By using RoomSure, you agree to the standard residency conduct protocols designed for harmony and safety." },
                { heading: "Cancellation Protocol", text: "Flex-Stay bookings allow for full refunds up to 72 hours before the move-in cycle begins." },
                { heading: "Liability Buffer", text: "RoomSure provides a standard liability buffer for all tenants, covering accidental damage within limits." }
            ]
        },
        verified_stays: {
            title: "Verified Stays",
            icon: "fa-check-double",
            sections: [
                { heading: "Physical Inspection", text: "We don't rely only on photos. Our team visits every property to ensure the amenities match the listing." },
                { heading: "Owner Authentication", text: "All property owners must provide legal documentation and undergo a background verification process." },
                { heading: "Live Reporting", text: "Tenants can report discrepancies in real-time, which triggers an immediate re-audit of the stay." }
            ]
        },
        student_housing: {
            title: "Student Housing",
            icon: "fa-graduation-cap",
            sections: [
                { heading: "Study-First Design", text: "Properties categorized under student housing feature dedicated quiet zones and ergonomic study spaces." },
                { heading: "Proximity Nodes", text: "All student housing units are located within a 2-5km radius of major educational institutions." },
                { heading: "Community Sync", text: "Access to student-exclusive events, workshops, and networking sessions within the RoomSure network." }
            ]
        },
        professional_living: {
            title: "Professional Living",
            icon: "fa-briefcase",
            sections: [
                { heading: "Work-From-Home Ready", text: "High-speed redundant internet and power backup are mandatory standards for our professional suites." },
                { heading: "Prime Locations", text: "Strategically located near major IT hubs and business districts to minimize commute times." },
                { heading: "Concierge Services", text: "Access to laundry, meal plans, and cleaning services designed for a busy professional lifestyle." }
            ]
        },
        coliving_spaces: {
            title: "Co-Living Spaces",
            icon: "fa-people-group",
            sections: [
                { heading: "Social Architecture", text: "Shared spaces designed to foster interaction, including gaming zones, community kitchens, and lounges." },
                { heading: "Matching Protocol", text: "Our AI helps match you with compatible roommates based on lifestyle, interests, and habits." },
                { heading: "Zero Maintenance", text: "End-to-end management of utilities, cleaning, and repairs so you can focus on building connections." }
            ]
        },
        help_center: {
            title: "Help Center",
            icon: "fa-circle-question",
            sections: [
                { heading: "Instant Resolution", text: "Most common issues like booking changes or payment queries can be handled via our AI Chatbot." },
                { heading: "Support Tickets", text: "Standard response time for complex tickets is under 4 hours during business cycles." },
                { heading: "Direct Patch", text: "Urgent issues grant you a direct patch to a protocol manager for immediate resolution." }
            ]
        },
        safety_security: {
            title: "Safety & Security",
            icon: "fa-shield-lock",
            sections: [
                { heading: "Tech-Enabled Security", text: "Many properties feature smart locks, CCTV surveillance in common areas, and biometric access." },
                { heading: "Night Protocols", text: "Standardized safety protocols for late-night entries and visitor management systems." },
                { heading: "Identity Guard", text: "We verify the identities of all residents to ensure a safe and trusted community for everyone." }
            ]
        },
        pricing_guide: {
            title: "Pricing Guide",
            icon: "fa-tags",
            sections: [
                { heading: "All-Inclusive Rent", text: "Most stays bundle electricity, water, internet, and maintenance into a single monthly fee." },
                { heading: "No Hidden Layers", text: "We guarantee zero hidden charges. What you see on the dashboard is what you pay." },
                { heading: "Refundable Deposits", text: "Standardized deposit policies ensure you get your security amount back within 7 days of move-out." }
            ]
        },
        partner_with_us: {
            title: "Partner with Us",
            icon: "fa-handshake",
            sections: [
                { heading: "Smart Monetization", text: "List your property and reach thousands of verified tenants with our advanced marketing engine." },
                { heading: "Property Management", text: "Optional end-to-end management services including rent collection, maintenance, and tenant vetting." },
                { heading: "Analytics Dashboard", text: "Access detailed insights into your property's performance, occupancy rates, and revenue growth." }
            ]
        }
    };

    const content = contentMap[type] || contentMap.privacy;

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-gray-950/90 backdrop-blur-2xl animate-in fade-in duration-500">
            <div className="bg-gray-900 w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl border border-white/10 animate-in zoom-in-95 duration-500 relative group">

                {/* Glow Effect */}
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-orange-600/20 blur-[100px] rounded-full group-hover:bg-orange-600/30 transition-colors duration-1000" />

                <div className="relative z-10 p-10 sm:p-14">
                    <div className="flex items-center justify-between mb-12">
                        <div className="flex items-center space-x-6">
                            <div className="w-16 h-16 rounded-2xl bg-orange-600/10 border border-orange-500/20 flex items-center justify-center text-orange-500 shadow-xl shadow-orange-600/10">
                                <i className={`fas ${content.icon} text-2xl`}></i>
                            </div>
                            <div>
                                <h3 className="text-3xl font-black text-white tracking-tighter uppercase">{content.title}</h3>
                                <p className="text-[10px] font-black text-orange-500/60 uppercase tracking-[0.3em] mt-1">Official Resource Protocol</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 text-gray-400 flex items-center justify-center hover:bg-red-500 hover:text-white hover:border-red-500 transition-all active:scale-90"
                        >
                            <i className="fas fa-times"></i>
                        </button>
                    </div>

                    <div className="space-y-10">
                        {content.sections.map((section, idx) => (
                            <div key={idx} className="space-y-3 group/section">
                                <div className="flex items-center space-x-3">
                                    <div className="h-1 w-6 bg-orange-600/40 rounded-full group-hover/section:w-10 group-hover/section:bg-orange-600 transition-all duration-500" />
                                    <h4 className="text-xs font-black text-white uppercase tracking-widest">{section.heading}</h4>
                                </div>
                                <p className="text-sm text-gray-400 leading-relaxed font-medium pl-9">
                                    {section.text}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-16 pt-8 border-t border-white/5 flex justify-between items-center">
                        <p className="text-[9px] font-black text-gray-600 uppercase tracking-widest">Version v2.4.0.8 // Access Protocol Active</p>
                        <button
                            onClick={onClose}
                            className="px-8 py-4 bg-orange-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:bg-orange-500 transition-all active:scale-95"
                        >
                            Understand & Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LegalModal;
