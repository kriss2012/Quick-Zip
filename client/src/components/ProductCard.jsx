import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Zap, Clock, Minus } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart, cartItems, updateQuantity } = useCart();
  const quantity = cartItems.find(item => item.id === product.id)?.quantity || 0;

  // Simulate Bestseller / New status for high-fidelity feel
  const productSeed = product.id?.charCodeAt?.(0) || 0;
  const isBestseller = productSeed % 4 === 0;
  const isNew = product.price > 200 && productSeed % 3 === 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, shadow: "0 25px 50px -12px rgba(0,0,0,0.1)" }}
      className="white-card !p-0 flex flex-col group h-full relative transition-all duration-300 hover:border-primary/30"
    >
      {/* Badges Overlay */}
      <div className="absolute top-2 left-2 z-20 flex flex-col gap-1 pointer-events-none">
        {isBestseller && (
          <div className="bg-orange-500 text-white text-[8px] font-black px-2 py-0.5 rounded-sm uppercase tracking-widest shadow-sm">
             Bestseller
          </div>
        )}
        {isNew && (
          <div className="bg-blinkit-green text-white text-[8px] font-black px-2 py-0.5 rounded-sm uppercase tracking-widest shadow-sm">
             New Launch
          </div>
        )}
      </div>

      {/* Image Section - High Fidelity */}
      <div className="relative aspect-square p-2 bg-gradient-to-b from-gray-50/50 to-transparent rounded-t-[2rem] overflow-hidden">
        <img 
          src={product.imageUrl || `https://via.placeholder.com/200?text=${product.name}`} 
          alt={product.name}
          className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700 ease-out"
        />
        
        {product.mrp > product.price && (
          <div className="absolute bottom-2 left-2 bg-blue-600 text-white text-[9px] font-bold px-2 py-1 rounded-lg shadow-xl flex items-center gap-1 border border-blue-400/20 backdrop-blur-sm">
            <Zap size={10} className="fill-current" />
            {Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF
          </div>
        )}

        <button className="absolute top-2 right-2 h-7 w-7 bg-white/80 backdrop-blur-md rounded-full shadow-sm flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all">
           <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
        </button>
      </div>

      {/* Info Section */}
      <div className="p-4 flex flex-col flex-grow bg-white rounded-b-[2rem]">
        {/* Delivery Time Badge */}
        <div className="flex items-center gap-2 mb-2">
          <div className="bg-gray-100 p-1.5 rounded-lg border border-gray-100">
             <Clock size={12} className="text-gray-600" />
          </div>
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-dotted border-gray-200">8-12 MINS</span>
        </div>
        
        <h3 className="text-sm font-bold text-blinkit-text line-clamp-2 h-10 mb-1 leading-snug tracking-tight">
          {product.name}
        </h3>
        
        <p className="text-xs text-gray-400 font-medium mb-4 italic">{product.unit || '1 unit'}</p>

        <div className="mt-auto flex items-center justify-between border-t border-gray-50 pt-4">
          <div className="flex flex-col">
            <span className="text-sm font-black text-blinkit-text tracking-tighter">₹{product.price}</span>
            {product.mrp > product.price && (
              <span className="text-[10px] text-gray-400 line-through opacity-60">₹{product.mrp}</span>
            )}
          </div>

          <div className="relative">
            {quantity > 0 ? (
              <div className="flex items-center gap-4 bg-blinkit-green text-white px-2 py-1.5 rounded-xl font-black text-xs shadow-lg shadow-blinkit-green/20">
                <button 
                  onClick={() => updateQuantity(product.id, -1)} 
                  className="w-6 h-6 flex items-center justify-center hover:bg-white/10 rounded-lg transition-colors"
                >
                  {quantity === 1 ? <Plus className="rotate-45" size={14} /> : <Minus size={14} />}
                </button>
                <motion.span 
                  key={quantity}
                  initial={{ scale: 1.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-4 text-center"
                >
                  {quantity}
                </motion.span>
                <button 
                  onClick={() => addToCart(product)} 
                  className="w-6 h-6 flex items-center justify-center hover:bg-white/10 rounded-lg transition-colors"
                >
                  +
                </button>
              </div>
            ) : (
              <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={() => addToCart(product)}
                className="btn-outline-success !px-6 !py-2 !rounded-xl !text-xs !bg-white group/btn flex items-center gap-2 hover:!bg-blinkit-green hover:!text-white transition-all shadow-sm"
              >
                ADD <Plus size={14} strokeWidth={3} className="group-hover/btn:rotate-90 transition-transform duration-300" />
              </motion.button>
            )}
            
            {/* Pop feedback logic would go here if we had local state for animation */}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
