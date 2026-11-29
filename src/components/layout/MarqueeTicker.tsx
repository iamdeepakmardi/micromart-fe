import React from 'react';

export const MarqueeTicker: React.FC = () => {
  const items = [
    '⚡ FREE EXPRESS SHIPPING ON ALL ORDERS',
    '✦ USE CODE [NEO10] FOR 15% OFF YOUR ORDER',
    '⚡ NEW ARRIVALS IN TECH, APPAREL & LIVING',
    '✦ 30-DAY HASSLE-FREE RETURNS & EXCHANGES',
    '⚡ 2-YEAR WARRANTY ON ALL HARDWARE',
    '✦ SECURE CHECKOUT & FAST ORDER TRACKING',
  ];

  return (
    <div className="bg-[#FFE600] border-b-3 border-black overflow-hidden py-1.5 font-mono text-xs font-black tracking-widest uppercase select-none">
      <div className="animate-marquee whitespace-nowrap flex gap-8">
        {items.concat(items).map((text, i) => (
          <span key={i} className="flex items-center gap-4">
            <span>{text}</span>
            <span className="text-black font-extrabold">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
};
