import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Eye, EyeOff, Mail, Lock, User, Building } from 'lucide-react';
import { generateId } from '../lib/utils';

type AuthMode = 'login' | 'register';

interface LoginForm {
  email: string;
  password: string;
}

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  company?: string;
}

export default function Auth() {
  const navigate = useNavigate();
  const { users, setCurrentUser, addUser } = useAppStore();
  const [mode, setMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [loginForm, setLoginForm] = useState<LoginForm>({
    email: '',
    password: ''
  });
  
  const [registerForm, setRegisterForm] = useState<RegisterForm>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    company: ''
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 查找用户
      const user = users.find(u => u.email === loginForm.email);
      
      if (!user) {
        setError('用户不存在');
        return;
      }
      
      // 简单的密码验证（实际项目中应该使用加密）
      if (loginForm.password !== '123456') {
        setError('密码错误');
        return;
      }
      
      setCurrentUser(user);
      navigate('/');
    } catch (err) {
      setError('登录失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      // 表单验证
      if (registerForm.password !== registerForm.confirmPassword) {
        setError('两次输入的密码不一致');
        return;
      }
      
      if (registerForm.password.length < 6) {
        setError('密码长度至少6位');
        return;
      }
      
      // 检查邮箱是否已存在
      const existingUser = users.find(u => u.email === registerForm.email);
      if (existingUser) {
        setError('该邮箱已被注册');
        return;
      }
      
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 创建新用户
      const newUser = {
        id: generateId(),
        name: registerForm.name,
        email: registerForm.email,
        role: 'participant' as const,
        joinedAt: new Date(),
        createdAt: new Date(),
        company: registerForm.company
      };
      
      addUser(newUser);
      setCurrentUser(newUser);
      navigate('/');
    } catch (err) {
      setError('注册失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-trae-green-50 to-trae-green-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-trae-green-600 to-trae-green-700 rounded-full flex items-center justify-center mb-4">
              <User className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              {mode === 'login' ? '登录账户' : '创建账户'}
            </h1>
            <p className="text-gray-600 mt-2">
              {mode === 'login' ? '欢迎回到黑客马拉松平台' : '加入我们的黑客马拉松社区'}
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <Input
                  label="邮箱地址"
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  placeholder="请输入邮箱地址"

                  required
                />
                
                <div className="relative">
                  <Input
                    label="密码"
                    type={showPassword ? 'text' : 'password'}
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="请输入密码"

                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? '登录中...' : '登录'}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <Input
                  label="姓名"
                  type="text"
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                  placeholder="请输入姓名"

                  required
                />
                
                <Input
                  label="邮箱地址"
                  type="email"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  placeholder="请输入邮箱地址"

                  required
                />
                
                <Input
                  label="公司/学校（可选）"
                  type="text"
                  value={registerForm.company}
                  onChange={(e) => setRegisterForm({ ...registerForm, company: e.target.value })}
                  placeholder="请输入公司或学校名称"

                />
                
                <div className="relative">
                  <Input
                    label="密码"
                    type={showPassword ? 'text' : 'password'}
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                    placeholder="请输入密码（至少6位）"

                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                
                <div className="relative">
                  <Input
                    label="确认密码"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={registerForm.confirmPassword}
                    onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                    placeholder="请再次输入密码"

                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? '注册中...' : '注册'}
                </Button>
              </form>
            )}
            
            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setError('');
                }}
                className="text-trae-green-600 hover:text-trae-green-800 text-sm font-medium"
              >
                {mode === 'login' ? '没有账户？立即注册' : '已有账户？立即登录'}
              </button>
            </div>
            
            {/* 演示用快速登录 */}
            <div className="border-t pt-6">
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}