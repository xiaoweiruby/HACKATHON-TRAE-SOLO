import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User, LogOut, Settings, Trophy, Upload, Home } from 'lucide-react';
import { useAppStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

/**
 * 导航栏组件属性接口
 */
interface NavbarProps {
  user?: SupabaseUser | null;
}

/**
 * 导航栏组件
 * 包含网站logo、导航菜单、用户状态等功能
 */
export const Navbar: React.FC<NavbarProps> = ({ user }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { currentUser, setCurrentUser } = useAppStore();
  const location = useLocation();

  // 使用Supabase用户或本地用户状态
  const activeUser = user || currentUser;

  // 导航菜单项
  const navItems = [
    { path: '/', label: '首页', icon: Home },
    { path: '/projects', label: '项目展示', icon: Trophy },
    { path: '/leaderboard', label: '排行榜', icon: Trophy },
  ];

  // 用户相关菜单项
  const userMenuItems = activeUser ? [
    { path: '/submit', label: '提交项目', icon: Upload },
    { path: '/profile', label: '个人中心', icon: User },
    { path: '/judge', label: '评委管理', icon: Settings },
    { path: '/admin', label: '活动管理', icon: Settings },
  ] : [];

  /**
   * 处理登出操作
   */
  const handleLogout = async () => {
    if (user) {
      // Supabase 用户登出
      await supabase.auth.signOut();
    } else {
      // 本地用户登出
      setCurrentUser(null);
    }
    setIsUserMenuOpen(false);
  };

  /**
   * 检查当前路径是否激活
   */
  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <img src="/favicon.svg" alt="TRAE SOLO" className="w-8 h-8" />
            <span className="text-xl font-bold bg-gradient-to-r from-trae-green-400 to-trae-green-600 bg-clip-text text-transparent">TRAE SOLO HACKATHON</span>
          </Link>

          {/* 桌面端导航菜单 */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                    isActive(item.path)
                      ? 'text-trae-green-600 bg-trae-green-50'
                      : 'text-gray-600 hover:text-trae-green-600 hover:bg-trae-green-50'
                  )}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* 用户菜单 */}
          <div className="hidden md:flex items-center space-x-4">
            {activeUser ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-trae-green-600 hover:bg-trae-green-50 transition-all duration-200"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-trae-green-500 to-trae-green-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {user ? (user.email?.charAt(0).toUpperCase() || 'U') : (currentUser?.name?.charAt(0) || 'U')}
                    </span>
                  </div>
                  <span>{user ? (user.email?.split('@')[0] || '用户') : (currentUser?.name || '用户')}</span>
                </button>

                {/* 用户下拉菜单 */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                    {userMenuItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                        >
                          <Icon size={16} />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                    <hr className="my-1" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
                    >
                      <LogOut size={16} />
                      <span>退出登录</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/auth">
                <Button variant="outline" size="sm">
                  登录
                </Button>
              </Link>
              <Link to="/auth">
                 <Button size="sm">
                   注册
                 </Button>
               </Link>
              </div>
            )}
          </div>

          {/* 移动端菜单按钮 */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-lg text-gray-600 hover:text-trae-green-600 hover:bg-trae-green-50 transition-all duration-200"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* 移动端菜单 */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <div className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      'flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                      isActive(item.path)
                        ? 'text-trae-green-600 bg-trae-green-50'
                        : 'text-gray-600 hover:text-trae-green-600 hover:bg-trae-green-50'
                    )}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              
              {activeUser ? (
                <>
                  <hr className="my-2" />
                  {userMenuItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-trae-green-600 hover:bg-trae-green-50 transition-all duration-200"
                      >
                        <Icon size={16} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 w-full px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-all duration-200"
                  >
                    <LogOut size={16} />
                    <span>退出登录</span>
                  </button>
                </>
              ) : (
                <>
                  <hr className="my-2" />
                  <div className="space-y-2">
                    <Link to="/auth" onClick={() => setIsMenuOpen(false)}>
                      <Button variant="outline" size="sm" className="w-full">
                        登录
                      </Button>
                    </Link>
                    <Link to="/auth" onClick={() => setIsMenuOpen(false)}>
                      <Button size="sm" className="w-full">
                        注册
                      </Button>
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};