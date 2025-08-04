import { createClient } from '@supabase/supabase-js'

/**
 * Supabase项目配置
 * 从环境变量中读取配置信息，确保敏感信息不会被提交到代码仓库
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// 检查环境变量是否正确配置
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    '缺少Supabase配置！请检查.env文件中的VITE_SUPABASE_URL和VITE_SUPABASE_ANON_KEY是否正确设置。'
  )
}

/**
 * 创建Supabase客户端实例
 * 用于处理认证、数据库操作等功能
 * 配置自动确认和错误处理
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // 自动刷新token
    autoRefreshToken: true,
    // 持久化会话
    persistSession: true,
    // 检测会话恢复
    detectSessionInUrl: true,
    // 流程类型设置
    flowType: 'pkce'
  }
})

/**
 * 认证相关的辅助函数
 */
export const auth = {
  /**
   * 获取当前用户信息
   * @returns 当前登录的用户对象或null
   */
  getCurrentUser: () => supabase.auth.getUser(),
  
  /**
   * 监听认证状态变化
   * @param callback 状态变化时的回调函数
   */
  onAuthStateChange: (callback: (event: string, session: any) => void) => {
    return supabase.auth.onAuthStateChange(callback)
  },
  
  /**
   * 用户登出
   * @returns Promise<void>
   */
  signOut: () => supabase.auth.signOut(),
  
  /**
   * 邮箱密码注册
   * @param email 邮箱地址
   * @param password 密码
   * @returns Promise<AuthResponse>
   */
  signUp: async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          // 需要邮箱确认
          emailRedirectTo: window.location.origin + '/auth'
        }
      });
      
      if (error) {
        console.error('注册错误:', error);
        throw error;
      }
      
      return { data, error };
    } catch (error) {
      console.error('注册失败:', error);
      throw error;
    }
  },
  
  /**
   * 邮箱密码登录
   * @param email 邮箱地址
   * @param password 密码
   * @returns Promise<AuthResponse>
   */
  signIn: async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) {
        console.error('登录错误:', error);
        throw error;
      }
      
      // 检查邮箱是否已确认
      if (data.user && !data.user.email_confirmed_at) {
        // 邮箱未确认，登出用户
        await supabase.auth.signOut();
        throw new Error('Email not confirmed');
      }
      
      return { data, error };
    } catch (error) {
      console.error('登录失败:', error);
      throw error;
    }
  },
  
  /**
   * 重发确认邮件
   * @param email 邮箱地址
   * @returns Promise<AuthResponse>
   */
  resendConfirmation: async (email: string) => {
    try {
      const { data, error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
        options: {
          emailRedirectTo: window.location.origin + '/auth'
        }
      });
      
      if (error) {
        console.error('重发确认邮件错误:', error);
        throw error;
      }
      
      return { data, error };
    } catch (error) {
      console.error('重发确认邮件失败:', error);
      throw error;
    }
  },
  
  /**
   * 获取错误信息的中文翻译
   * @param error 错误对象
   * @returns 中文错误信息
   */
  getErrorMessage: (error: any): string => {
    if (!error) return '';
    
    const errorMessages: { [key: string]: string } = {
      'Invalid login credentials': '邮箱或密码错误',
      'Email not confirmed': '邮箱未确认，请先确认您的邮箱后再登录',
      'User already registered': '该邮箱已注册，请直接登录',
      'Password should be at least 6 characters': '密码至少需要6位字符',
      'Invalid email': '邮箱格式不正确',
      'Signup is disabled': '注册功能已禁用',
      'Email rate limit exceeded': '邮件发送频率过高，请稍后再试',
      'For security purposes, you can only request this after': '出于安全考虑，请稍后再试',
      'Too many requests': '请求过于频繁，请稍后再试'
    };
    
    const message = error.message || error.error_description || error.toString();
    
    // 查找匹配的错误信息
    for (const [key, value] of Object.entries(errorMessages)) {
      if (message.includes(key)) {
        return value;
      }
    }
    
    return message || '操作失败，请重试';
  }
}