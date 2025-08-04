import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Settings, Trophy, Calendar, Edit3, Save, X, Plus, Trash2 } from 'lucide-react';
import { useAppStore, Project } from '@/store';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { ProjectCard } from '@/components/ProjectCard';
import { cn } from '@/lib/utils';

/**
 * 个人中心页面
 * 包含用户信息管理、项目管理等功能
 */
export default function Profile() {
  const navigate = useNavigate();
  const { currentUser, projects, updateUser } = useAppStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'projects' | 'settings'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    bio: currentUser?.bio || '',
    company: currentUser?.company || '',
    location: currentUser?.location || ''
  });

  // 如果用户未登录，跳转到登录页
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="text-center p-8">
            <User size={48} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              请先登录
            </h2>
            <p className="text-gray-600 mb-6">
              您需要登录后才能访问个人中心
            </p>
            <Button variant="primary" className="w-full">
              立即登录
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 获取用户的项目
  const userProjects = projects.filter(project => 
    project.teamMembers.some(member => member.email === currentUser.email)
  );

  /**
   * 保存用户信息
   */
  const handleSaveProfile = () => {
    updateUser({
      ...currentUser,
      ...editForm
    });
    setIsEditing(false);
  };

  /**
   * 取消编辑
   */
  const handleCancelEdit = () => {
    setEditForm({
      name: currentUser.name,
      email: currentUser.email,
      bio: currentUser.bio || '',
      company: currentUser.company || '',
      location: currentUser.location || ''
    });
    setIsEditing(false);
  };

  /**
   * 格式化日期
   */
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  };

  /**
   * 获取用户统计信息
   */
  const getUserStats = () => {
    const totalProjects = userProjects.length;
    const totalScores = userProjects.reduce((sum, project) => sum + project.scores.length, 0);
    const averageScore = userProjects.length > 0 
      ? userProjects.reduce((sum, project) => sum + project.averageScore, 0) / userProjects.length
      : 0;
    const totalComments = userProjects.reduce((sum, project) => sum + project.comments.length, 0);

    return {
      totalProjects,
      totalScores,
      averageScore,
      totalComments
    };
  };

  const stats = getUserStats();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            个人中心
          </h1>
          <p className="text-gray-600 mt-2">
            管理您的个人信息和参赛项目
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* 侧边栏 */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6">
                {/* 用户头像和基本信息 */}
                <div className="text-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-r from-trae-green-500 to-trae-green-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                    {currentUser.name.charAt(0)}
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {currentUser.name}
                  </h2>
                  <p className="text-gray-600">{currentUser.email}</p>
                  <div className="mt-2">
                    <span className={cn(
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                      currentUser.role === 'judge' 
                        ? 'bg-purple-100 text-purple-800'
                        : currentUser.role === 'admin'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-trae-green-100 text-trae-green-800'
                    )}>
                      {currentUser.role === 'judge' ? '评委' : 
                       currentUser.role === 'admin' ? '管理员' : '参赛者'}
                    </span>
                  </div>
                </div>

                {/* 导航菜单 */}
                <nav className="space-y-2">
                  {[
                    { id: 'profile', label: '个人信息', icon: User },
                    { id: 'projects', label: '我的项目', icon: Trophy },
                    { id: 'settings', label: '账户设置', icon: Settings }
                  ].map(item => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id as any)}
                        className={cn(
                          'w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                          activeTab === item.id
                            ? 'bg-trae-green-500 text-white'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                        )}
                      >
                        <Icon size={16} className="mr-3" />
                        {item.label}
                      </button>
                    );
                  })}
                </nav>
              </CardContent>
            </Card>

            {/* 统计信息 */}
            <Card className="mt-6">
              <CardHeader>
                <h3 className="text-lg font-bold text-gray-900">
                  统计信息
                </h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">参赛项目</span>
                    <span className="font-bold text-trae-green-600">
                      {stats.totalProjects}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">获得评分</span>
                    <span className="font-bold text-trae-green-600">
                      {stats.totalScores}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">平均分数</span>
                    <span className="font-bold text-yellow-600">
                      {stats.averageScore.toFixed(1)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">收到评论</span>
                    <span className="font-bold text-purple-600">
                      {stats.totalComments}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 主要内容区域 */}
          <div className="lg:col-span-3">
            {/* 个人信息标签页 */}
            {activeTab === 'profile' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900">
                      个人信息
                    </h2>
                    {!isEditing ? (
                      <Button
                        variant="outline"
                        onClick={() => setIsEditing(true)}
                      >
                        <Edit3 size={16} className="mr-2" />
                        编辑
                      </Button>
                    ) : (
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          onClick={handleCancelEdit}
                        >
                          <X size={16} className="mr-2" />
                          取消
                        </Button>
                        <Button onClick={handleSaveProfile}>
                          <Save size={16} className="mr-2" />
                          保存
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      label="姓名"
                      value={isEditing ? editForm.name : currentUser.name}
                      onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                      disabled={!isEditing}
                    />
                    <Input
                      label="邮箱"
                      type="email"
                      value={isEditing ? editForm.email : currentUser.email}
                      onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                      disabled={!isEditing}
                    />
                    <Input
                      label="公司/组织"
                      value={isEditing ? editForm.company : (currentUser.company || '')}
                      onChange={(e) => setEditForm(prev => ({ ...prev, company: e.target.value }))}
                      disabled={!isEditing}
                      placeholder="请输入公司或组织名称"
                    />
                    <Input
                      label="所在地"
                      value={isEditing ? editForm.location : (currentUser.location || '')}
                      onChange={(e) => setEditForm(prev => ({ ...prev, location: e.target.value }))}
                      disabled={!isEditing}
                      placeholder="请输入所在城市"
                    />
                  </div>
                  <div className="mt-6">
                    <Textarea
                      label="个人简介"
                      value={isEditing ? editForm.bio : (currentUser.bio || '')}
                      onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                      disabled={!isEditing}
                      placeholder="介绍一下您自己..."
                      rows={4}
                    />
                  </div>
                  
                  {/* 账户信息 */}
                  <div className="mt-8 pt-6 border-t">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      账户信息
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          用户角色
                        </label>
                        <div className={cn(
                          'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
                          currentUser.role === 'judge' 
                            ? 'bg-purple-100 text-purple-800'
                            : currentUser.role === 'admin'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-trae-green-100 text-trae-green-800'
                        )}>
                          {currentUser.role === 'judge' ? '评委' : 
                           currentUser.role === 'admin' ? '管理员' : '参赛者'}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          注册时间
                        </label>
                        <p className="text-gray-900">
                          {formatDate(currentUser.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 我的项目标签页 */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-bold text-gray-900">
                        我的项目 ({userProjects.length})
                      </h2>
                      <Button onClick={() => navigate('/submit')}>
                        <Plus size={16} className="mr-2" />
                        提交新项目
                      </Button>
                    </div>
                  </CardHeader>
                </Card>

                {userProjects.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-12">
                      <Trophy size={48} className="mx-auto text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        还没有参赛项目
                      </h3>
                      <p className="text-gray-600 mb-6">
                        快来提交您的第一个项目吧！
                      </p>
                      <Button onClick={() => navigate('/submit')}>
                        <Plus size={16} className="mr-2" />
                        提交项目
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {userProjects.map(project => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        rank={projects.indexOf(project) + 1}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 账户设置标签页 */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                {/* 密码设置 */}
                <Card>
                  <CardHeader>
                    <h2 className="text-xl font-bold text-gray-900">
                      密码设置
                    </h2>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <Input
                        label="当前密码"
                        type="password"
                        placeholder="请输入当前密码"
                      />
                      <Input
                        label="新密码"
                        type="password"
                        placeholder="请输入新密码"
                      />
                      <Input
                        label="确认新密码"
                        type="password"
                        placeholder="请再次输入新密码"
                      />
                    </div>
                    <Button className="mt-6">
                      更新密码
                    </Button>
                  </CardContent>
                </Card>

                {/* 通知设置 */}
                <Card>
                  <CardHeader>
                    <h2 className="text-xl font-bold text-gray-900">
                      通知设置
                    </h2>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900">
                            邮件通知
                          </h3>
                          <p className="text-sm text-gray-600">
                            接收项目评分、评论等通知邮件
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          defaultChecked
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900">
                            比赛提醒
                          </h3>
                          <p className="text-sm text-gray-600">
                            接收比赛截止时间等重要提醒
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          defaultChecked
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900">
                            获奖通知
                          </h3>
                          <p className="text-sm text-gray-600">
                            第一时间获知获奖信息
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          defaultChecked
                        />
                      </div>
                    </div>
                    <Button className="mt-6">
                      保存设置
                    </Button>
                  </CardContent>
                </Card>

                {/* 危险操作 */}
                <Card>
                  <CardHeader>
                    <h2 className="text-xl font-bold text-red-600">
                      危险操作
                    </h2>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <h3 className="font-medium text-red-900 mb-2">
                          删除账户
                        </h3>
                        <p className="text-sm text-red-700 mb-4">
                          删除账户后，您的所有数据将被永久删除且无法恢复。
                        </p>
                        <Button variant="danger">
                          <Trash2 size={16} className="mr-2" />
                          删除账户
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}