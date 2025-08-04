import React, { useState } from 'react';
import { auth } from '../lib/supabase';
import { Button } from './ui/Button';
import { AlertCircle, CheckCircle, Eye, EyeOff, Mail, RefreshCw } from 'lucide-react';

interface CustomAuthProps {
  onSuccess: (user: any) => void;
  onError: (error: string) => void;
  onLoading: (loading: boolean) => void;
}

/**
 * 自定义认证组件
 * 提供更好的用户体验和错误处理
 */
export default function CustomAuth({ onSuccess, onError, onLoading }: CustomAuthProps) {
  const [isLogin, setIsLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');
  const [localSuccess, setLocalSuccess] = useState('');
  const [showEmailConfirmation, setShowEmailConfirmation] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  /**
   * 处理表单提交
   * @param e 表单事件
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 清除之前的消息
    setLocalError('');
    setLocalSuccess('');
    onError('');
    
    // 基本验证
    if (!email || !password) {
      const errorMsg = '请填写完整的邮箱和密码';
      setLocalError(errorMsg);
      onError(errorMsg);
      return;
    }
    
    if (password.length < 6) {
      const errorMsg = '密码至少需要6位字符';
      setLocalError(errorMsg);
      onError(errorMsg);
      return;
    }
    
    // 邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      const errorMsg = '请输入有效的邮箱地址';
      setLocalError(errorMsg);
      onError(errorMsg);
      return;
    }
    
    setLoading(true);
    onLoading(true);
    
    try {
      let result;
      
      if (isLogin) {
        // 登录
        setLocalSuccess('正在登录...');
        result = await auth.signIn(email, password);
      } else {
        // 注册
        setLocalSuccess('正在注册...');
        result = await auth.signUp(email, password);
      }
      
      if (result.error) {
        throw result.error;
      }
      
      if (result.data?.user) {
        if (isLogin) {
          // 登录成功
          const successMsg = '登录成功！';
          setLocalSuccess(successMsg);
          onSuccess(result.data.user);
        } else {
          // 注册成功，显示邮箱确认提示
          setShowEmailConfirmation(true);
          const successMsg = '注册成功！我们已向您的邮箱发送了确认邮件，请点击邮件中的链接完成注册。';
          setLocalSuccess(successMsg);
        }
      } else if (!isLogin) {
        // 注册成功但需要确认邮箱
        setShowEmailConfirmation(true);
        const successMsg = '注册成功！请检查您的邮箱以确认注册。';
        setLocalSuccess(successMsg);
      }
      
    } catch (error: any) {
      console.error('认证错误:', error);
      const errorMessage = auth.getErrorMessage(error);
      
      // 如果是邮箱未确认错误，显示邮箱确认界面
      if (error.message === 'Email not confirmed') {
        setShowEmailConfirmation(true);
        setLocalError('邮箱未确认，请先确认您的邮箱后再登录');
      } else {
        setLocalError(errorMessage);
      }
      
      onError(errorMessage);
    } finally {
      setLoading(false);
      onLoading(false);
    }
  };

  /**
   * 切换登录/注册模式
   */
  const toggleMode = () => {
    setIsLogin(!isLogin);
    setLocalError('');
    setLocalSuccess('');
    setShowEmailConfirmation(false);
    onError('');
  };
  
  /**
   * 重发确认邮件
   */
  const handleResendConfirmation = async () => {
    if (!email) {
      setLocalError('请先输入邮箱地址');
      return;
    }
    
    setResendLoading(true);
    setLocalError('');
    
    try {
      await auth.resendConfirmation(email);
      setLocalSuccess('确认邮件已重新发送，请检查您的邮箱');
    } catch (error: any) {
      const errorMessage = auth.getErrorMessage(error);
      setLocalError(errorMessage);
    } finally {
      setResendLoading(false);
    }
  };
  
  /**
   * 返回登录界面
   */
  const handleBackToLogin = () => {
    setShowEmailConfirmation(false);
    setIsLogin(true);
    setLocalError('');
    setLocalSuccess('');
  };

  // 如果显示邮箱确认界面
  if (showEmailConfirmation) {
    return (
      <div className="space-y-6">
        {/* 邮箱确认提示 */}
        <div className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <Mail className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">请确认您的邮箱</h3>
            <p className="text-sm text-gray-600 mb-4">
              我们已向 <span className="font-medium text-gray-900">{email}</span> 发送了确认邮件
            </p>
            <div className="text-xs text-gray-500 space-y-1">
              <p>• 请检查您的邮箱（包括垃圾邮件文件夹）</p>
              <p>• 点击邮件中的确认链接完成注册</p>
              <p>• 确认后即可正常登录使用</p>
            </div>
          </div>
        </div>
        
        {/* 错误和成功消息 */}
        {localError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <p className="text-sm text-red-800">{localError}</p>
            </div>
          </div>
        )}
        
        {localSuccess && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <p className="text-sm text-green-800">{localSuccess}</p>
            </div>
          </div>
        )}
        
        {/* 操作按钮 */}
        <div className="space-y-3">
          <Button
            onClick={handleResendConfirmation}
            disabled={resendLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            {resendLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>重新发送中...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <Mail className="h-4 w-4" />
                <span>重新发送确认邮件</span>
              </div>
            )}
          </Button>
          
          <Button
            onClick={handleBackToLogin}
            variant="outline"
            className="w-full"
          >
            返回登录
          </Button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* 错误和成功消息 */}
      {localError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <p className="text-sm text-red-800">{localError}</p>
          </div>
        </div>
      )}
      
      {localSuccess && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <p className="text-sm text-green-800">{localSuccess}</p>
          </div>
        </div>
      )}
      
      {/* 认证表单 */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 邮箱输入 */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            邮箱地址
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="请输入您的邮箱地址"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-trae-green-500 focus:border-trae-green-500"
            disabled={loading}
            required
          />
        </div>
        
        {/* 密码输入 */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
            密码
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isLogin ? '请输入您的密码' : '请输入您的密码（至少6位）'}
              className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-trae-green-500 focus:border-trae-green-500"
              disabled={loading}
              required
              minLength={6}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              disabled={loading}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4 text-gray-400" />
              ) : (
                <Eye className="h-4 w-4 text-gray-400" />
              )}
            </button>
          </div>
        </div>
        
        {/* 提交按钮 */}
        <Button
          type="submit"
          className="w-full bg-trae-green-600 hover:bg-trae-green-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
          disabled={loading}
        >
          {loading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>{isLogin ? '登录中...' : '注册中...'}</span>
            </div>
          ) : (
            isLogin ? '登录' : '注册'
          )}
        </Button>
        
        {/* 切换登录/注册 */}
        <div className="text-center">
          <button
            type="button"
            onClick={toggleMode}
            className="text-trae-green-600 hover:text-trae-green-800 text-sm font-medium"
            disabled={loading}
          >
            {isLogin ? '没有账户？立即注册' : '已有账户？立即登录'}
          </button>
        </div>
      </form>
    </div>
  );
}