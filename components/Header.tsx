import React from 'react';
import { Sparkles, Mic2 } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <div className="w-full py-8 text-center relative overflow-hidden bg-gradient-to-r from-luxury-900 via-luxury-800 to-luxury-900 border-b border-luxury-gold/20">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-luxury-gold rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-luxury-purple rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
      </div>
      
      <div className="relative z-10 flex flex-col items-center justify-center space-y-2">
        <div className="flex items-center space-x-3 mb-2">
          <Sparkles className="w-6 h-6 text-luxury-gold animate-spin-slow" />
          <span className="text-luxury-gold tracking-[0.2em] text-xs font-bold uppercase">Công Nghệ AI Tương Lai</span>
          <Sparkles className="w-6 h-6 text-luxury-gold animate-spin-slow" />
        </div>
        
        <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-gray-200 to-gray-500 drop-shadow-2xl font-serif">
          SIÊU APP VIP PRO
        </h1>
        
        <div className="h-1 w-32 bg-luxury-gold rounded-full my-4 shadow-[0_0_15px_#fbbf24]"></div>
        
        <p className="text-gray-400 text-sm md:text-lg max-w-2xl px-4 font-light italic">
          "Chuyển Đổi Văn Bản Thành Kiệt Tác Âm Thanh & Video"
        </p>
      </div>
    </div>
  );
};

export default Header;