import { motion } from 'framer-motion';

export default function Button({ 
  children, 
  variant = 'primary', 
  isLoading = false, 
  disabled = false, 
  className = '', 
  ...props 
}) {
  
  // Définition des styles selon la variante
  const variants = {
    primary: 'bg-primary-400 hover:bg-primary-500 text-white shadow-sm',
    secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
    outline: 'border-2 border-primary-200 hover:bg-primary-50 text-primary-600',
    danger: 'bg-red-500 hover:bg-red-600 text-white',
    ghost: 'hover:bg-primary-50 text-primary-600'
  };

  const baseStyles = 'flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <motion.button
      whileTap={{ scale: 0.97 }} // Petite animation au clic
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <>
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          <span>Chargement...</span>
        </>
      ) : (
        children
      )}
    </motion.button>
  );
}