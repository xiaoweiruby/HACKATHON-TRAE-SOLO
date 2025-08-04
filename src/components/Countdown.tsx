import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

/**
 * 倒计时组件接口
 */
interface CountdownProps {
  targetDate: Date;
  className?: string;
  showIcon?: boolean;
}

/**
 * 时间单位接口
 */
interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * 倒计时组件
 * 显示距离目标时间的剩余时间
 */
export const Countdown: React.FC<CountdownProps> = ({ 
  targetDate, 
  className = '', 
  showIcon = true 
}) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft());
  const [isExpired, setIsExpired] = useState(false);

  /**
   * 计算剩余时间
   * @returns 剩余时间对象
   */
  function calculateTimeLeft(): TimeLeft {
    const difference = +targetDate - +new Date();
    
    if (difference > 0) {
      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      };
    }
    
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  /**
   * 更新倒计时
   */
  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);
      
      // 检查是否已过期
      if (newTimeLeft.days === 0 && newTimeLeft.hours === 0 && 
          newTimeLeft.minutes === 0 && newTimeLeft.seconds === 0) {
        setIsExpired(true);
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  /**
   * 格式化数字，确保两位数显示
   * @param num 数字
   * @returns 格式化后的字符串
   */
  const formatNumber = (num: number): string => {
    return num.toString().padStart(2, '0');
  };

  // 如果已过期，显示过期信息
  if (isExpired) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        {showIcon && <Clock className="mr-2 text-gray-500" size={20} />}
        <span className="text-gray-500 font-medium">活动已开始</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      {showIcon && <Clock className="mr-3 text-trae-green-300" size={20} />}
      
      <div className="flex items-center space-x-2 text-center">
        {/* 天数 */}
        {timeLeft.days > 0 && (
          <>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 min-w-[60px]">
              <div className="text-2xl font-bold text-white">{formatNumber(timeLeft.days)}</div>
              <div className="text-xs text-trae-green-200">天</div>
            </div>
            <span className="text-white text-xl font-bold">:</span>
          </>
        )}
        
        {/* 小时 */}
        <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 min-w-[60px]">
          <div className="text-2xl font-bold text-white">{formatNumber(timeLeft.hours)}</div>
          <div className="text-xs text-trae-green-200">时</div>
        </div>
        
        <span className="text-white text-xl font-bold">:</span>
        
        {/* 分钟 */}
        <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 min-w-[60px]">
          <div className="text-2xl font-bold text-white">{formatNumber(timeLeft.minutes)}</div>
          <div className="text-xs text-trae-green-200">分</div>
        </div>
        
        <span className="text-white text-xl font-bold">:</span>
        
        {/* 秒数 */}
        <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 min-w-[60px]">
          <div className="text-2xl font-bold text-white">{formatNumber(timeLeft.seconds)}</div>
          <div className="text-xs text-trae-green-200">秒</div>
        </div>
      </div>
    </div>
  );
};

export default Countdown;