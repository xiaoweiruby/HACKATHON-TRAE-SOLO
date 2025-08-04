import React, { useState } from 'react';
import { Search, Plus, Edit3, Trash2, Shield, Mail, Calendar, Filter, MoreVertical, UserCheck, UserX } from 'lucide-react';
import { useAppStore, User, UserRole } from '@/store';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

/**
 * 评委管理页面
 * 仅管理员可访问，用于管理评委账户
 */
export default function JudgeManagement() {
  const { currentUser, users, addUser, updateUser, deleteUser } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<UserRole | 'all'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'judge' as UserRole,
    company: '',
    bio: ''
  });

  // 权限检查
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="text-center p-8">
            <Shield size={48} className="mx-auto text-red-400 mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              访问被拒绝
            </h2>
            <p className="text-gray-600 mb-6">
              您没有权限访问此页面
            </p>
            <Button variant="outline" onClick={() => window.history.back()}>
              返回
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 过滤用户列表
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  /**
   * 添加新用户
   */
  const handleAddUser = () => {
    if (!newUser.name || !newUser.email) return;

    const user: User = {
      id: Date.now().toString(),
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      company: newUser.company,
      bio: newUser.bio,
      createdAt: new Date()
    };

    addUser(user);
    setNewUser({ name: '', email: '', role: 'judge', company: '', bio: '' });
    setShowAddModal(false);
  };

  /**
   * 更新用户信息
   */
  const handleUpdateUser = () => {
    if (!editingUser) return;
    updateUser(editingUser);
    setEditingUser(null);
  };

  /**
   * 删除用户
   */
  const handleDeleteUser = (userId: string) => {
    if (window.confirm('确定要删除这个用户吗？此操作不可撤销。')) {
      deleteUser(userId);
    }
  };

  /**
   * 格式化日期
   */
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  /**
   * 获取角色显示文本
   */
  const getRoleText = (role: UserRole) => {
    switch (role) {
      case 'admin': return '管理员';
      case 'judge': return '评委';
      case 'participant': return '参赛者';
      default: return role;
    }
  };

  /**
   * 获取角色样式
   */
  const getRoleStyle = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'judge': return 'bg-purple-100 text-purple-800';
      case 'participant': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            用户管理
          </h1>
          <p className="text-gray-600 mt-2">
            管理平台用户账户和权限
          </p>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Shield className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">总用户数</p>
                  <p className="text-2xl font-bold text-gray-900">{users.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <UserCheck className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">评委数量</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {users.filter(u => u.role === 'judge').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <UserX className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">参赛者</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {users.filter(u => u.role === 'participant').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-lg">
                  <Shield className="h-6 w-6 text-red-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">管理员</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {users.filter(u => u.role === 'admin').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 操作栏 */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                {/* 搜索 */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="text"
                    placeholder="搜索用户..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                {/* 角色筛选 */}
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value as UserRole | 'all')}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">所有角色</option>
                  <option value="admin">管理员</option>
                  <option value="judge">评委</option>
                  <option value="participant">参赛者</option>
                </select>
              </div>
              
              {/* 添加用户按钮 */}
              <Button onClick={() => setShowAddModal(true)}>
                <Plus size={16} className="mr-2" />
                添加用户
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 用户列表 */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold text-gray-900">
              用户列表 ({filteredUsers.length})
            </h2>
          </CardHeader>
          <CardContent>
            {filteredUsers.length === 0 ? (
              <div className="text-center py-12">
                <Shield size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  没有找到用户
                </h3>
                <p className="text-gray-600">
                  尝试调整搜索条件或添加新用户
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        用户信息
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        角色
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        公司/组织
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        注册时间
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-medium">
                              {user.name.charAt(0)}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {user.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {user.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={cn(
                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                            getRoleStyle(user.role)
                          )}>
                            {getRoleText(user.role)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {user.company || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setEditingUser(user)}
                            >
                              <Edit3 size={14} />
                            </Button>
                            {user.id !== currentUser.id && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteUser(user.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 size={14} />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 添加用户模态框 */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md mx-4">
              <CardHeader>
                <h3 className="text-lg font-bold text-gray-900">
                  添加新用户
                </h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Input
                    label="姓名 *"
                    value={newUser.name}
                    onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="请输入姓名"
                  />
                  <Input
                    label="邮箱 *"
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="请输入邮箱"
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      角色 *
                    </label>
                    <select
                      value={newUser.role}
                      onChange={(e) => setNewUser(prev => ({ ...prev, role: e.target.value as UserRole }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="participant">参赛者</option>
                      <option value="judge">评委</option>
                      <option value="admin">管理员</option>
                    </select>
                  </div>
                  <Input
                    label="公司/组织"
                    value={newUser.company}
                    onChange={(e) => setNewUser(prev => ({ ...prev, company: e.target.value }))}
                    placeholder="请输入公司或组织"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAddModal(false);
                    setNewUser({ name: '', email: '', role: 'judge', company: '', bio: '' });
                  }}
                >
                  取消
                </Button>
                <Button
                  onClick={handleAddUser}
                  disabled={!newUser.name || !newUser.email}
                >
                  添加
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}

        {/* 编辑用户模态框 */}
        {editingUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md mx-4">
              <CardHeader>
                <h3 className="text-lg font-bold text-gray-900">
                  编辑用户信息
                </h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Input
                    label="姓名 *"
                    value={editingUser.name}
                    onChange={(e) => setEditingUser(prev => prev ? { ...prev, name: e.target.value } : null)}
                    placeholder="请输入姓名"
                  />
                  <Input
                    label="邮箱 *"
                    type="email"
                    value={editingUser.email}
                    onChange={(e) => setEditingUser(prev => prev ? { ...prev, email: e.target.value } : null)}
                    placeholder="请输入邮箱"
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      角色 *
                    </label>
                    <select
                      value={editingUser.role}
                      onChange={(e) => setEditingUser(prev => prev ? { ...prev, role: e.target.value as UserRole } : null)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={editingUser.id === currentUser.id} // 不能修改自己的角色
                    >
                      <option value="participant">参赛者</option>
                      <option value="judge">评委</option>
                      <option value="admin">管理员</option>
                    </select>
                  </div>
                  <Input
                    label="公司/组织"
                    value={editingUser.company || ''}
                    onChange={(e) => setEditingUser(prev => prev ? { ...prev, company: e.target.value } : null)}
                    placeholder="请输入公司或组织"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setEditingUser(null)}
                >
                  取消
                </Button>
                <Button onClick={handleUpdateUser}>
                  保存
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}