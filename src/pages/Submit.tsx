import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Plus, X, Users, Code, Globe, FileText, CheckCircle } from 'lucide-react';
import { useAppStore, Project, TeamMember } from '@/store';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import { insertProject } from '@/lib/projects';
import { supabase } from '@/lib/supabase';

/**
 * 项目提交页面
 * 包含项目信息填写、文件上传、团队管理等功能
 */
export default function Submit() {
  const navigate = useNavigate();
  const { currentUser, addProject } = useAppStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 表单数据
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    techStack: [] as string[],
    demoUrl: '',
    codeUrl: '',
    imageUrl: ''
  });
  
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    {
      id: '1',
      name: currentUser?.name || '',
      role: '项目负责人',
      email: currentUser?.email || ''
    }
  ]);
  
  const [newTech, setNewTech] = useState('');
  const [newMember, setNewMember] = useState({ name: '', role: '', email: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 步骤配置
  const steps = [
    { id: 1, title: '基本信息', icon: FileText },
    { id: 2, title: '团队管理', icon: Users },
    { id: 3, title: '项目链接', icon: Globe },
    { id: 4, title: '确认提交', icon: CheckCircle }
  ];

  /**
   * 验证当前步骤
   */
  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};
    
    switch (step) {
      case 1:
        if (!formData.title.trim()) newErrors.title = '项目名称不能为空';
        if (!formData.description.trim()) newErrors.description = '项目描述不能为空';
        if (formData.techStack.length === 0) newErrors.techStack = '请至少添加一个技术栈';
        break;
      case 2:
        if (teamMembers.length === 0) newErrors.team = '团队至少需要一名成员';
        break;
      case 3:
        // 链接是可选的，但如果填写了需要验证格式
        if (formData.demoUrl && !isValidUrl(formData.demoUrl)) {
          newErrors.demoUrl = '请输入有效的演示链接';
        }
        if (formData.codeUrl && !isValidUrl(formData.codeUrl)) {
          newErrors.codeUrl = '请输入有效的代码链接';
        }
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * 验证URL格式
   */
  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  /**
   * 添加技术栈
   */
  const addTechStack = () => {
    if (newTech.trim() && !formData.techStack.includes(newTech.trim())) {
      setFormData(prev => ({
        ...prev,
        techStack: [...prev.techStack, newTech.trim()]
      }));
      setNewTech('');
    }
  };

  /**
   * 移除技术栈
   */
  const removeTechStack = (tech: string) => {
    setFormData(prev => ({
      ...prev,
      techStack: prev.techStack.filter(t => t !== tech)
    }));
  };

  /**
   * 添加团队成员
   */
  const addTeamMember = () => {
    if (newMember.name.trim() && newMember.email.trim()) {
      const member: TeamMember = {
        id: Date.now().toString(),
        name: newMember.name.trim(),
        role: newMember.role.trim() || '团队成员',
        email: newMember.email.trim()
      };
      setTeamMembers(prev => [...prev, member]);
      setNewMember({ name: '', role: '', email: '' });
    }
  };

  /**
   * 移除团队成员
   */
  const removeTeamMember = (id: string) => {
    if (teamMembers.length > 1) {
      setTeamMembers(prev => prev.filter(member => member.id !== id));
    }
  };

  /**
   * 下一步
   */
  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length));
    }
  };

  /**
   * 上一步
   */
  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  /**
   * 提交项目
   */
  const handleSubmit = async () => {
    if (!currentUser) {
      alert('请先登录');
      return;
    }

    if (!validateStep(4)) return;

    setIsSubmitting(true);
    
    try {
      // 使用 Supabase 会话的用户ID，确保通过 RLS 检查
      const { data: userData, error: userErr } = await supabase.auth.getUser();
      if (userErr || !userData?.user) {
        alert('未检测到有效登录会话，请先通过邮箱登录后再提交');
        return;
      }

      const supabaseUserId = userData.user.id;

      const newProject: Project = {
        id: Date.now().toString(),
        title: formData.title,
        description: formData.description,
        techStack: formData.techStack,
        teamMembers,
        submittedBy: supabaseUserId,
        submittedAt: new Date(),
        demoUrl: formData.demoUrl || undefined,
        codeUrl: formData.codeUrl || undefined,
        imageUrl: formData.imageUrl || `https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(formData.title + ' ' + formData.description)}&image_size=landscape_16_9`,
        scores: [],
        averageScore: 0,
        comments: []
      };

      const { data, error } = await insertProject(newProject);
      if (error) {
        console.error('提交失败:', error);
        alert('提交失败：' + (error.message || '请稍后重试'));
        return;
      }

      const createdId = (data && (data.id || data["id"])) ? String(data.id || data["id"]) : newProject.id;
      const savedProject: Project = { ...newProject, id: createdId };
      
      addProject(savedProject);
      navigate(`/projects/${createdId}`);
    } catch (error: any) {
      console.error('提交失败:', error);
      alert('提交失败，请重试：' + (error.message || '未知错误'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // 如果用户未登录，显示登录提示
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
        <Card className="max-w-md w-full">
          <CardContent className="text-center p-8">
            <Users size={48} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              请先登录
            </h2>
            <p className="text-gray-600 mb-6">
              您需要登录后才能提交项目
            </p>
            <Button variant="primary" className="w-full">
              立即登录
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            提交参赛项目
          </h1>
          <p className="text-gray-600">
            请填写完整的项目信息，我们将对您的作品进行专业评审
          </p>
        </div>

        {/* 步骤指示器 */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className={cn(
                    'flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200',
                    isActive && 'bg-blue-500 text-white',
                    isCompleted && 'bg-green-500 text-white',
                    !isActive && !isCompleted && 'bg-gray-200 text-gray-600'
                  )}>
                    <Icon size={20} />
                    <span className="font-medium">{step.title}</span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={cn(
                      'w-12 h-0.5 mx-2',
                      isCompleted ? 'bg-green-500' : 'bg-gray-300'
                    )} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 表单内容 */}
        <Card>
          <CardContent className="p-8">
            {/* 步骤1: 基本信息 */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  项目基本信息
                </h2>
                
                <Input
                  label="项目名称 *"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  error={errors.title}
                  placeholder="请输入项目名称"
                />
                
                <Textarea
                  label="项目描述 *"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  error={errors.description}
                  placeholder="详细描述您的项目功能、特色和创新点"
                  rows={6}
                />
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    技术栈 *
                  </label>
                  <div className="flex space-x-2 mb-3">
                    <Input
                      value={newTech}
                      onChange={(e) => setNewTech(e.target.value)}
                      placeholder="添加技术栈"
                      onKeyPress={(e) => e.key === 'Enter' && addTechStack()}
                    />
                    <Button type="button" onClick={addTechStack}>
                      <Plus size={16} />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.techStack.map((tech, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full"
                      >
                        {tech}
                        <button
                          type="button"
                          onClick={() => removeTechStack(tech)}
                          className="ml-2 text-blue-600 hover:text-blue-800"
                        >
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                  {errors.techStack && (
                    <p className="text-sm text-red-600 mt-1">{errors.techStack}</p>
                  )}
                </div>
              </div>
            )}

            {/* 步骤2: 团队管理 */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  团队成员管理
                </h2>
                
                {/* 现有团队成员 */}
                <div className="space-y-3">
                  {teamMembers.map((member, index) => (
                    <div key={member.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-medium">
                          {member.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{member.name}</div>
                          <div className="text-sm text-gray-600">{member.role}</div>
                          <div className="text-sm text-gray-500">{member.email}</div>
                        </div>
                      </div>
                      {index > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTeamMember(member.id)}
                        >
                          <X size={16} />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                
                {/* 添加新成员 */}
                <div className="border-t pt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    添加团队成员
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      label="姓名"
                      value={newMember.name}
                      onChange={(e) => setNewMember(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="成员姓名"
                    />
                    <Input
                      label="角色"
                      value={newMember.role}
                      onChange={(e) => setNewMember(prev => ({ ...prev, role: e.target.value }))}
                      placeholder="如：前端开发"
                    />
                    <Input
                      label="邮箱"
                      type="email"
                      value={newMember.email}
                      onChange={(e) => setNewMember(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="邮箱地址"
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={addTeamMember}
                    className="mt-4"
                    disabled={!newMember.name || !newMember.email}
                  >
                    <Plus size={16} className="mr-2" />
                    添加成员
                  </Button>
                </div>
              </div>
            )}

            {/* 步骤3: 项目链接 */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  项目链接 (可选)
                </h2>
                
                <Input
                  label="演示链接"
                  value={formData.demoUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, demoUrl: e.target.value }))}
                  error={errors.demoUrl}
                  placeholder="https://your-demo.com"
                  helperText="项目的在线演示地址"
                />
                
                <Input
                  label="代码仓库"
                  value={formData.codeUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, codeUrl: e.target.value }))}
                  error={errors.codeUrl}
                  placeholder="https://github.com/username/project"
                  helperText="GitHub、GitLab等代码托管平台链接"
                />
                
                <Input
                  label="项目图片"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                  placeholder="https://example.com/image.jpg"
                  helperText="项目截图或logo的链接地址"
                />
              </div>
            )}

            {/* 步骤4: 确认提交 */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  确认项目信息
                </h2>
                
                <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                  <div>
                    <h3 className="font-medium text-gray-900">项目名称</h3>
                    <p className="text-gray-600">{formData.title}</p>
                  </div>
                  
                  <div>
                    <h3 className="font-medium text-gray-900">项目描述</h3>
                    <p className="text-gray-600">{formData.description}</p>
                  </div>
                  
                  <div>
                    <h3 className="font-medium text-gray-900">技术栈</h3>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {formData.techStack.map((tech, index) => (
                        <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium text-gray-900">团队成员 ({teamMembers.length}人)</h3>
                    <div className="mt-1 space-y-1">
                      {teamMembers.map(member => (
                        <p key={member.id} className="text-gray-600 text-sm">
                          {member.name} - {member.role}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-900 mb-2">提交须知</h3>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• 项目提交后可以继续编辑，直到比赛截止</li>
                    <li>• 评委将从技术实现、创新性、实用性等维度进行评分</li>
                    <li>• 请确保项目信息真实有效</li>
                    <li>• 获奖项目将有机会获得投资和孵化机会</li>
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
          
          <CardFooter className="flex justify-between px-8 py-6 bg-gray-50">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
            >
              上一步
            </Button>
            
            {currentStep < steps.length ? (
              <Button onClick={nextStep}>
                下一步
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="min-w-[120px]"
              >
                {isSubmitting ? '提交中...' : '提交项目'}
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}