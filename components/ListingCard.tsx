
import { Link } from 'react-router-dom';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Listing } from '../types';
import { geminiService } from '../services/geminiService';

interface Props {
  listing: Listing;
  index?: number;
}

interface MediaItem {
  url: string;
  type: 'image' | 'video' | 'testimonial';
}

const ListingCard: React.FC<Props> = ({ listing, index = 0 }) => {
  const [isNearbyOpen, setIsNearbyOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [nearbyData, setNearbyData] = useState<{ text: string, links: any[] } | null>(null);
  const [currentMediaIdx, setCurrentMediaIdx] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [isHeartAnimating, setIsHeartAnimating] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  // Visibility Observer for Scroll Transitions
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const totalAvailableBeds = useMemo(() => {
    if (!listing.roomTypes || listing.roomTypes.length === 0) return 0;
    return listing.roomTypes.reduce((acc, room) => acc + (room.availableBeds || 0), 0);
  }, [listing.roomTypes]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const media: MediaItem[] = useMemo(() => {
    const items: MediaItem[] = [];
    (listing.images || []).forEach(img => items.push({ url: img, type: 'image' }));
    (listing.videos || []).forEach(vid => items.push({ url: vid, type: 'video' }));
    (listing.testimonialVideos || []).forEach(vid => items.push({ url: vid, type: 'testimonial' }));
    return items;
  }, [listing]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('roomsure_saved_listings') || '[]');
    setIsSaved(saved.includes(listing.id));
  }, [listing.id]);

  const toggleSave = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const saved = JSON.parse(localStorage.getItem('roomsure_saved_listings') || '[]');
    let newSaved;
    if (saved.includes(listing.id)) {
      newSaved = saved.filter((id: string) => id !== listing.id);
      setIsSaved(false);
    } else {
      newSaved = [...saved, listing.id];
      setIsSaved(true);
      setIsHeartAnimating(true);
      setTimeout(() => setIsHeartAnimating(false), 400);
    }
    localStorage.setItem('roomsure_saved_listings', JSON.stringify(newSaved));
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const shareData = {
      title: listing.title,
      text: `Checkout this ${listing.gender} ${listing.type} in ${listing.location} on RoomSure!`,
      url: `${window.location.origin}/#/listing/${listing.id}`,
    };
    try {
      await navigator.clipboard.writeText(shareData.url);
      setShareFeedback('LINK COPIED');
    } catch (err) { console.error(err); }
    setTimeout(() => setShareFeedback(null), 2000);
  };

  return (
    <>
      <div
        ref={cardRef}
        className={`group relative block rounded-[2.5rem] overflow-hidden bg-white border border-gray-100 transition-all duration-700 transform ease-out ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-95'
          } hover:shadow-[0_40px_80px_-20px_rgba(234,88,12,0.15)] hover:-translate-y-2`}
        style={{ transitionDelay: `${(index % 4) * 100}ms` }}
      >
        <Link to={`/listing/${listing.id}`} className="block relative overflow-hidden">
          <div className="relative aspect-[4/5] overflow-hidden">
            {/* Media Container */}
            <div className="absolute inset-0 transition-transform duration-1000 group-hover:scale-110">
              {media.map((item, idx) => (
                <div key={idx} className={`absolute inset-0 transition-opacity duration-700 ${idx === currentMediaIdx ? 'opacity-100' : 'opacity-0'}`}>
                  {item.type === 'image' ? (
                    <img src={item.url} alt="" className="object-cover w-full h-full" />
                  ) : (
                    <video src={item.url} className="object-cover w-full h-full" autoPlay muted loop playsInline />
                  )}
                </div>
              ))}
            </div>

            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
            <div className="absolute inset-0 bg-gradient-to-tr from-orange-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

            {/* Top Badges */}
            <div className="absolute top-6 left-6 flex flex-col space-y-2 z-20">
              <div className={`px-3 py-1.5 rounded-full backdrop-blur-md border border-white/20 text-[10px] font-black text-white uppercase tracking-widest shadow-xl flex items-center ${listing.gender === 'Female' ? 'bg-pink-500/80' : listing.gender === 'Male' ? 'bg-blue-500/80' : 'bg-orange-600/80'}`}>
                <i className={`fas ${listing.gender === 'Female' ? 'fa-venus' : listing.gender === 'Male' ? 'fa-mars' : 'fa-unisex'} mr-2`}></i>
                {listing.gender === 'Unisex' ? 'CO-LIVING' : listing.gender.toUpperCase()}
              </div>
              {totalAvailableBeds > 0 && totalAvailableBeds < 10 && (
                <div className="px-3 py-1.5 rounded-full bg-red-600 border border-white/20 text-[10px] font-black text-white uppercase tracking-widest shadow-xl animate-pulse">
                  <i className="fas fa-fire mr-2"></i>
                  {totalAvailableBeds} BEDS LEFT
                </div>
              )}
            </div>

            {/* Favorite Button */}
            <button
              onClick={toggleSave}
              className={`absolute top-6 right-6 w-11 h-11 rounded-2xl backdrop-blur-md border border-white/20 flex items-center justify-center transition-all duration-500 z-20 ${isSaved ? 'bg-orange-500 text-white border-orange-400' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
              <i className={`${isSaved ? 'fas' : 'far'} fa-heart text-base ${isHeartAnimating ? 'animate-ping' : ''}`}></i>
            </button>

            {/* Bottom Content Over Image */}
            <div className="absolute bottom-6 left-6 right-6 z-20 transform transition-transform duration-500 group-hover:-translate-y-2">
              <div className="flex items-center space-x-2 mb-2">
                <div className="h-0.5 w-8 bg-orange-500 rounded-full group-hover:w-12 transition-all duration-500" />
                <p className="text-[10px] font-black text-orange-400 uppercase tracking-[0.2em]">{listing.type}</p>
              </div>
              <h3 className="text-2xl font-black text-white leading-none uppercase tracking-tighter mb-2 group-hover:text-orange-100 transition-colors">{listing.title}</h3>
              <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest flex items-center">
                <i className="fas fa-location-dot mr-2 text-orange-500"></i>
                {listing.area}, {listing.city}
              </p>
            </div>
          </div>
        </Link>

        {/* Card Footer */}
        <div className="p-6 bg-white relative">
          <div className="flex justify-between items-center mb-6">
            <div className="flex flex-col">
              <div className="flex items-baseline space-x-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Starts from</span>
                <span className="text-2xl font-black text-gray-900 tracking-tighter">₹{listing.price.toLocaleString()}</span>
              </div>
              <span className="text-[10px] font-bold text-orange-600/60 uppercase tracking-[0.2em] mt-1">/ ALL INCLUSIVE</span>
            </div>

            <button onClick={handleShare} className="relative w-11 h-11 rounded-2xl bg-gray-50 border border-gray-100 text-gray-400 flex items-center justify-center hover:bg-orange-50 hover:text-orange-600 hover:border-orange-100 transition-all duration-300">
              <i className="fas fa-share-nodes text-sm"></i>
              {shareFeedback && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 bg-gray-900 text-white text-[9px] font-black px-3 py-1.5 rounded-lg whitespace-nowrap animate-bounce shadow-xl">
                  {shareFeedback}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-gray-900" />
                </div>
              )}
            </button>
          </div>

          <Link
            to={`/listing/${listing.id}`}
            className="group/btn relative w-full h-14 bg-gray-900 text-white rounded-[1.25rem] font-black text-xs text-center uppercase tracking-[0.2em] overflow-hidden transition-all hover:bg-orange-600 hover:shadow-[0_15px_30px_rgba(234,88,12,0.35)] active:scale-95 flex items-center justify-center"
          >
            <span className="relative z-10 flex items-center">
              View details
              <i className="fas fa-arrow-right-long ml-3 group-hover/btn:translate-x-2 transition-transform"></i>
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-orange-600 to-orange-500 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
          </Link>
        </div>
      </div>
    </>
  );
};

export default ListingCard;
