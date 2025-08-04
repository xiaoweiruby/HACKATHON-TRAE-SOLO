import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, auth } from '../lib/supabase';
import { useAppStore } from '../store';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { User as UserIcon, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { generateId } from '../lib/utils';
import CustomAuth from '../components/CustomAuth';

/**
 * 认证页面组件
 * 使用Supabase Auth UI提供邮箱注册登录功能
 */

export default function Auth() {
  const navigate = useNavigate();
  const { users, setCurrentUser, addUser } = useAppStore();
  const [showDemo, setShowDemo] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string>('');
  const [authSuccess, setAuthSuccess] = useState<string>('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  
  /**
   * 监听认证状态变化
   * 当用户登录成功后自动跳转到首页
   */
  useEffect(() => {
    // 获取当前会话
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.error('获取会话失败:', error);
        setAuthError(auth.getErrorMessage(error));
      }
      setSession(session);
      if (session) {
        handleAuthSuccess(session.user);
      }
      setLoading(false);
    });

    // 监听认证状态变化
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth event:', event, session);
      setSession(session);
      
      // 处理不同的认证事件
       switch (event) {
         case 'SIGNED_IN':
           if (session?.user) {
             // 检查邮箱是否已确认
             if (session.user.email_confirmed_at) {
               setAuthSuccess('登录成功！正在跳转...');
               setAuthError('');
               handleAuthSuccess(session.user);
             } else {
               // 邮箱未确认，不允许登录
               setAuthError('邮箱未确认，请先确认您的邮箱后再登录');
               setAuthSuccess('');
               // 登出用户
               supabase.auth.signOut();
             }
           }
           setIsRegistering(false);
           break;
        case 'SIGNED_OUT':
          setAuthSuccess('');
          setAuthError('');
          break;
        case 'PASSWORD_RECOVERY':
          setAuthSuccess('密码重置邮件已发送，请检查您的邮箱');
          setAuthError('');
          break;
        case 'TOKEN_REFRESHED':
          console.log('Token refreshed');
          break;
        case 'USER_UPDATED':
          console.log('User updated');
          break;
        default:
          break;
      }
    });

    return () => subscription.unsubscribe();
  }, []);
  
  /**
   * 监听Auth UI的错误事件
   */
  useEffect(() => {
    // 监听全局错误
    const handleError = (event: any) => {
      if (event.detail && event.detail.error) {
        const errorMessage = auth.getErrorMessage(event.detail.error);
        setAuthError(errorMessage);
        setAuthSuccess('');
      }
    };
    
    // 添加事件监听器
    window.addEventListener('supabase:auth-error', handleError);
    
    return () => {
      window.removeEventListener('supabase:auth-error', handleError);
    };
  }, []);
  
  /**
   * 处理认证成功后的逻辑
   * @param user Supabase用户对象
   */
  const handleAuthSuccess = (user: any) => {
    // 创建或更新用户信息
    const existingUser = users.find(u => u.email === user.email);
    
    if (existingUser) {
      setCurrentUser(existingUser);
    } else {
      // 创建新用户
      const newUser = {
        id: user.id,
        name: user.user_metadata?.name || user.email?.split('@')[0] || '用户',
        email: user.email,
        role: 'participant' as const,
        joinedAt: new Date(),
        createdAt: new Date(),
        company: user.user_metadata?.company || ''
      };
      
      addUser(newUser);
      setCurrentUser(newUser);
    }
    
    navigate('/');
  };

  /**
   * 演示账户快速登录
   * @param role 用户角色
   */

  const handleQuickLogin = (role: 'admin' | 'judge' | 'participant') => {
    const demoUsers = {
      admin: users.find(u => u.role === 'admin'),
      judge: users.find(u => u.role === 'judge'),
      participant: users.find(u => u.role === 'participant')
    };
    
    const user = demoUsers[role];
    if (user) {
      setCurrentUser(user);
      navigate('/');
    }
  };

  // 如果已经登录，显示加载状态
  if (session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-trae-green-50 to-trae-green-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-trae-green-600 mx-auto mb-4"></div>
          <p className="text-trae-green-600">登录成功，正在跳转...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-trae-green-50 to-trae-green-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-trae-green-600 to-trae-green-700 rounded-full flex items-center justify-center mb-4">
              <UserIcon className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              TRAE SOLO HACKATHON
            </h1>
            <p className="text-gray-600 mt-2">
              使用邮箱注册或登录参加黑客马拉松
            </p>
            
            {/* 注册流程说明 */}
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-start space-x-2">
                <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">注册流程：</p>
                  <ul className="space-y-1 text-xs">
                    <li>• 输入有效邮箱地址和密码（至少6位）</li>
                    <li>• 点击注册按钮完成注册</li>
                    <li>• 检查邮箱并点击确认链接</li>
                    <li>• 邮箱确认后即可正常登录</li>
                    <li>• 如遇到限制提示，请稍等片刻再试</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* 错误和成功消息显示 */}
            {authError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <p className="text-sm text-red-800">{authError}</p>
                </div>
              </div>
            )}
            
            {authSuccess && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <p className="text-sm text-green-800">{authSuccess}</p>
                </div>
              </div>
            )}
            
            {/* 自定义认证组件 */}
             <CustomAuth
               onSuccess={handleAuthSuccess}
               onError={setAuthError}
               onLoading={(loading) => {
                 // 可以在这里处理全局加载状态
                 console.log('Auth loading:', loading);
               }}
             />
            
            {/* 演示用快速登录 */}
            <div className="border-t pt-6">
              <div className="text-center mb-4">
                <button
                  type="button"
                  onClick={() => setShowDemo(!showDemo)}
                  className="text-trae-green-600 hover:text-trae-green-800 text-sm font-medium"
                >
                  {showDemo ? '隐藏演示登录' : '显示演示登录'}
                </button>
              </div>
              
              {showDemo && (
                <div>
                  <p className="text-center text-sm text-gray-600 mb-4">演示账户快速登录</p>
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickLogin('admin')}
                      className="text-xs"
                    >
                      管理员
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickLogin('judge')}
                      className="text-xs"
                    >
                      评委
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickLogin('participant')}
                      className="text-xs"
                    >
                      参赛者
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}