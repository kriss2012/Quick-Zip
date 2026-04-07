import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Zap } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart, cartItems } = useCart();
  const quantity = cartItems.find(item => item.id === product.id)?.quantity || 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="white-card !p-0 flex flex-col group h-full"
    >
      {/* Image Section */}
      <div className="relative aspect-square p-4 bg-white rounded-t-xl overflow-hidden">
        <img 
          src={product.imageUrl || `https://via.placeholder.com/200?text=${product.name}`} 
          alt={product.name}
          className="w-full h-full object-contain group-hover:scale-105 transition-all duration-500"
        />
        {product.mrp > product.price && (
          <div className="absolute top-2 left-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center gap-1">
            <Zap size={10} className="fill-current" />
            {Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="p-3 flex flex-col flex-grow">
        <div className="flex items-center gap-1 mb-1">
          <div className="bg-gray-100 p-1 rounded">
             <Zap size={10} className="text-gray-500 fill-current" />
          </div>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">8 MINS</span>
        </div>
        
        <h3 className="text-sm font-bold text-blinkit-text line-clamp-2 h-10 mb-1 leading-snug">
          {product.name}
        </h3>
        
        <p className="text-xs text-gray-500 mb-4">{product.unit || '1 unit'}</p>

        <div className="mt-auto flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm font-bold text-blinkit-text">₹{product.price}</span>
            {product.mrp > product.price && (
              <span className="text-[10px] text-gray-400 line-through">₹{product.mrp}</span>
            )}
          </div>

          {quantity > 0 ? (
            <div className="flex items-center gap-3 bg-blinkit-green text-white px-2 py-1.5 rounded-lg font-bold text-sm">
              <button onClick={() => addToCart({ ...product, quantity: -1 })} className="hover:scale-110 active:scale-90">-</button>
              <span>{quantity}</span>
              <button onClick={() => addToCart(product)} className="hover:scale-110 active:scale-90">+</button>
            </div>
          ) : (
            <button 
              onClick={() => addToCart(product)}
              className="btn-outline-success flex items-center justify-center gap-1"
            >
              ADD <Plus size={14} strokeWidth={3} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
