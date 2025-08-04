import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

/**
 * 通用按钮组件
 * @param variant - 按钮样式变体
 * @param size - 按钮尺寸
 * @param className - 额外的CSS类名
 * @param children - 按钮内容
 * @param props - 其他HTML按钮属性
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variantClasses = {
    primary: 'bg-gradient-to-r from-trae-green-500 to-trae-green-600 hover:from-trae-green-600 hover:to-trae-green-700 text-white shadow-lg hover:shadow-xl focus:ring-trae-green-500',
    secondary: 'bg-gradient-to-r from-trae-green-400 to-trae-green-500 hover:from-trae-green-500 hover:to-trae-green-600 text-white shadow-lg hover:shadow-xl focus:ring-trae-green-500',
    outline: 'border-2 border-gray-300 hover:border-trae-green-500 text-gray-700 hover:text-trae-green-600 hover:bg-trae-green-50 focus:ring-trae-green-500',
    ghost: 'text-gray-600 hover:text-trae-green-600 hover:bg-trae-green-50 focus:ring-trae-green-500',
    danger: 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg hover:shadow-xl focus:ring-red-500'
  };
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };
  
  return (
    <button
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};