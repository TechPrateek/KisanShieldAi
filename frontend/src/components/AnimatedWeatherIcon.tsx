import React from 'react';
import { motion } from 'framer-motion';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from 'lucide-react';

interface AnimatedWeatherIconProps {
  icon: string;
  size?: number;
  lowDataMode?: boolean;
  className?: string;
}

export const AnimatedWeatherIcon: React.FC<AnimatedWeatherIconProps> = ({
  icon,
  size = 36,
  lowDataMode = false,
  className = '',
}) => {
  const renderIcon = () => {
    switch (icon) {
      case 'sun':
        return <Sun size={size} className={`text-amber-400 ${className}`} />;
      case 'partly-cloudy':
        return <CloudSun size={size} className={`text-amber-300 ${className}`} />;
      case 'cloud':
        return <Cloud size={size} className={`text-slate-300 ${className}`} />;
      case 'fog':
        return <CloudFog size={size} className={`text-sky-200 ${className}`} />;
      case 'drizzle':
        return <CloudDrizzle size={size} className={`text-sky-300 ${className}`} />;
      case 'rain':
      case 'heavy-rain':
        return <CloudRain size={size} className={`text-sky-400 ${className}`} />;
      case 'storm':
        return <CloudLightning size={size} className={`text-amber-300 ${className}`} />;
      case 'snow':
        return <CloudSnow size={size} className={`text-sky-100 ${className}`} />;
      default:
        return <CloudSun size={size} className={`text-amber-300 ${className}`} />;
    }
  };

  if (lowDataMode) {
    return <span className="inline-flex items-center justify-center">{renderIcon()}</span>;
  }

  return (
    <motion.span
      className="inline-flex items-center justify-center"
      animate={icon === 'sun' ? { rotate: [0, 8, 0] } : { y: [0, -3, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
    >
      {renderIcon()}
    </motion.span>
  );
};
