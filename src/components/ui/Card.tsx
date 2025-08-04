import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * 卡片容器组件
 * @param children - 卡片内容
 * @param className - 额外的CSS类名
 * @param hover - 是否启用悬停效果
 */
export const Card: React.FC<CardProps> = ({ children, className, hover = false }) => {
  return (
    <div
      className={cn(
        'bg-white rounded-xl shadow-md border border-gray-200',
        hover && 'hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  );
};

/**
 * 卡片头部组件
 * @param children - 头部内容
 * @param className - 额外的CSS类名
 */
export const CardHeader: React.FC<CardHeaderProps> = ({ children, className }) => {
  return (
    <div className={cn('p-6 pb-4', className)}>
      {children}
    </div>
  );
};

/**
 * 卡片内容组件
 * @param children - 内容
 * @param className - 额外的CSS类名
 */
export const CardContent: React.FC<CardContentProps> = ({ children, className }) => {
  return (
    <div className={cn('px-6 pb-4', className)}>
      {children}
    </div>
  );
};

/**
 * 卡片底部组件
 * @param children - 底部内容
 * @param className - 额外的CSS类名
 */
export const CardFooter: React.FC<CardFooterProps> = ({ children, className }) => {
  return (
    <div className={cn('px-6 py-4 bg-gray-50 rounded-b-xl border-t border-gray-100', className)}>
      {children}
    </div>
  );
};