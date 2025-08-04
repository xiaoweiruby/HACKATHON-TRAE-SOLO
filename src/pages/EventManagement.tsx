import React, { useState } from 'react';
import { useAppStore } from '../store';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Input, Textarea } from '../components/ui/Input';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Trophy, 
  Settings, 
  Plus,
  Edit3,
  Trash2,
  Save,
  X
} from 'lucide-react';
import { generateId } from '../lib/utils';

interface EventSettings {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  location: string;
  maxTeamSize: number;
  maxParticipants: number;
  prizes: Prize[];
  rules: string[];
  schedule: ScheduleItem[];
}

interface Prize {
  id: string;
  rank: number;
  title: string;
  amount: string;
  description: string;
}

interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  description: string;
  location?: string;
}

export default function EventManagement() {
  const { currentUser } = useAppStore();
  const [activeTab, setActiveTab] = useState<'basic' | 'prizes' | 'schedule' | 'rules'>('basic');
  const [isEditing, setIsEditing] = useState(false);
  const [editingPrize, setEditingPrize] = useState<Prize | null>(null);
  const [editingSchedule, setEditingSchedule] = useState<ScheduleItem | null>(null);
  const [newRule, setNewRule] = useState('');
  
  // 模拟活动设置数据
  const [eventSettings, setEventSettings] = useState<EventSettings>({
    id: '1',
    title: '2024春季黑客马拉松',
    description: '为期48小时的编程挑战，展示你的创新能力和技术实力。本次比赛面向所有开发者，无论你是学生还是职业程序员，都欢迎参加。',
    startDate: '2024-03-15T09:00',
    endDate: '2024-03-17T18:00',
    registrationDeadline: '2024-03-10T23:59',
    location: '北京科技大学体育馆',
    maxTeamSize: 4,
    maxParticipants: 200,
    prizes: [
      {
        id: '1',
        rank: 1,
        title: '冠军奖',
        amount: '¥50,000',
        description: '最佳整体项目奖励'
      },
      {
        id: '2',
        rank: 2,
        title: '亚军奖',
        amount: '¥30,000',
        description: '第二名项目奖励'
      },
      {
        id: '3',
        rank: 3,
        title: '季军奖',
        amount: '¥20,000',
        description: '第三名项目奖励'
      },
      {
        id: '4',
        rank: 4,
        title: '最佳创新奖',
        amount: '¥10,000',
        description: '最具创新性的项目'
      }
    ],
    rules: [
      '每个团队最多4人',
      '项目必须在比赛期间从零开始开发',
      '可以使用任何编程语言和框架',
      '必须提供项目演示和源代码',
      '禁止抄袭他人作品',
      '评委决定最终获奖名单'
    ],
    schedule: [
      {
        id: '1',
        time: '2024-03-15 09:00',
        title: '开幕式',
        description: '活动介绍、规则说明、团队组建',
        location: '主会场'
      },
      {
        id: '2',
        time: '2024-03-15 10:00',
        title: '编程开始',
        description: '48小时编程马拉松正式开始',
        location: '开发区域'
      },
      {
        id: '3',
        time: '2024-03-16 12:00',
        title: '中期检查',
        description: '项目进度检查和导师指导',
        location: '各开发区域'
      },
      {
        id: '4',
        time: '2024-03-17 16:00',
        title: '项目提交截止',
        description: '所有项目必须在此时间前提交',
        location: '线上提交'
      },
      {
        id: '5',
        time: '2024-03-17 17:00',
        title: '项目展示',
        description: '各团队进行项目演示和答辩',
        location: '展示大厅'
      },
      {
        id: '6',
        time: '2024-03-17 18:00',
        title: '颁奖典礼',
        description: '公布获奖名单并颁发奖品',
        location: '主会场'
      }
    ]
  });

  // 权限检查
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="text-center py-8">
            <Settings className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">访问受限</h2>
            <p className="text-gray-600">只有管理员可以访问活动管理页面</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSaveBasicInfo = () => {
    setIsEditing(false);
    // 这里应该调用API保存数据
    console.log('保存基本信息:', eventSettings);
  };

  const handleAddPrize = () => {
    const newPrize: Prize = {
      id: generateId(),
      rank: eventSettings.prizes.length + 1,
      title: '',
      amount: '',
      description: ''
    };
    setEditingPrize(newPrize);
  };

  const handleSavePrize = () => {
    if (!editingPrize) return;
    
    if (editingPrize.id && eventSettings.prizes.find(p => p.id === editingPrize.id)) {
      // 更新现有奖项
      setEventSettings({
        ...eventSettings,
        prizes: eventSettings.prizes.map(p => p.id === editingPrize.id ? editingPrize : p)
      });
    } else {
      // 添加新奖项
      setEventSettings({
        ...eventSettings,
        prizes: [...eventSettings.prizes, { ...editingPrize, id: generateId() }]
      });
    }
    
    setEditingPrize(null);
  };

  const handleDeletePrize = (prizeId: string) => {
    setEventSettings({
      ...eventSettings,
      prizes: eventSettings.prizes.filter(p => p.id !== prizeId)
    });
  };

  const handleAddScheduleItem = () => {
    const newItem: ScheduleItem = {
      id: generateId(),
      time: '',
      title: '',
      description: '',
      location: ''
    };
    setEditingSchedule(newItem);
  };

  const handleSaveScheduleItem = () => {
    if (!editingSchedule) return;
    
    if (editingSchedule.id && eventSettings.schedule.find(s => s.id === editingSchedule.id)) {
      // 更新现有日程
      setEventSettings({
        ...eventSettings,
        schedule: eventSettings.schedule.map(s => s.id === editingSchedule.id ? editingSchedule : s)
      });
    } else {
      // 添加新日程
      setEventSettings({
        ...eventSettings,
        schedule: [...eventSettings.schedule, { ...editingSchedule, id: generateId() }]
      });
    }
    
    setEditingSchedule(null);
  };

  const handleDeleteScheduleItem = (itemId: string) => {
    setEventSettings({
      ...eventSettings,
      schedule: eventSettings.schedule.filter(s => s.id !== itemId)
    });
  };

  const handleAddRule = () => {
    if (newRule.trim()) {
      setEventSettings({
        ...eventSettings,
        rules: [...eventSettings.rules, newRule.trim()]
      });
      setNewRule('');
    }
  };

  const handleDeleteRule = (index: number) => {
    setEventSettings({
      ...eventSettings,
      rules: eventSettings.rules.filter((_, i) => i !== index)
    });
  };

  const tabs = [
    { id: 'basic', label: '基本信息', icon: Settings },
    { id: 'prizes', label: '奖项设置', icon: Trophy },
    { id: 'schedule', label: '活动日程', icon: Calendar },
    { id: 'rules', label: '比赛规则', icon: Users }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">活动管理</h1>
          <p className="text-gray-600 mt-2">管理黑客马拉松活动的各项设置</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* 侧边栏导航 */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-0">
                <nav className="space-y-1">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`w-full flex items-center px-4 py-3 text-left text-sm font-medium rounded-lg transition-colors ${
                          activeTab === tab.id
                            ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                      >
                        <Icon className="h-5 w-5 mr-3" />
                        {tab.label}
                      </button>
                    );
                  })}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* 主内容区域 */}
          <div className="lg:col-span-3">
            {activeTab === 'basic' && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">基本信息</h2>
                    <p className="text-gray-600">设置活动的基本信息</p>
                  </div>
                  <Button
                    variant={isEditing ? 'outline' : 'primary'}
                    onClick={() => isEditing ? handleSaveBasicInfo() : setIsEditing(true)}
                  >
                    {isEditing ? (
                      <><Save className="h-4 w-4 mr-2" />保存</>
                    ) : (
                      <><Edit3 className="h-4 w-4 mr-2" />编辑</>
                    )}
                  </Button>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      label="活动标题"
                      value={eventSettings.title}
                      onChange={(e) => setEventSettings({ ...eventSettings, title: e.target.value })}
                      disabled={!isEditing}
                    />
                    <Input
                      label="活动地点"
                      value={eventSettings.location}
                      onChange={(e) => setEventSettings({ ...eventSettings, location: e.target.value })}
                      disabled={!isEditing}

                    />
                  </div>
                  
                  <Textarea
                    label="活动描述"
                    value={eventSettings.description}
                    onChange={(e) => setEventSettings({ ...eventSettings, description: e.target.value })}
                    disabled={!isEditing}
                    rows={4}
                  />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      label="开始时间"
                      type="datetime-local"
                      value={eventSettings.startDate}
                      onChange={(e) => setEventSettings({ ...eventSettings, startDate: e.target.value })}
                      disabled={!isEditing}
                    />
                    <Input
                      label="结束时间"
                      type="datetime-local"
                      value={eventSettings.endDate}
                      onChange={(e) => setEventSettings({ ...eventSettings, endDate: e.target.value })}
                      disabled={!isEditing}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Input
                      label="报名截止时间"
                      type="datetime-local"
                      value={eventSettings.registrationDeadline}
                      onChange={(e) => setEventSettings({ ...eventSettings, registrationDeadline: e.target.value })}
                      disabled={!isEditing}
                    />
                    <Input
                      label="最大团队人数"
                      type="number"
                      value={eventSettings.maxTeamSize.toString()}
                      onChange={(e) => setEventSettings({ ...eventSettings, maxTeamSize: parseInt(e.target.value) || 1 })}
                      disabled={!isEditing}
                    />
                    <Input
                      label="最大参与人数"
                      type="number"
                      value={eventSettings.maxParticipants.toString()}
                      onChange={(e) => setEventSettings({ ...eventSettings, maxParticipants: parseInt(e.target.value) || 1 })}
                      disabled={!isEditing}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'prizes' && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">奖项设置</h2>
                    <p className="text-gray-600">设置比赛奖项和奖金</p>
                  </div>
                  <Button onClick={handleAddPrize}>
                    <Plus className="h-4 w-4 mr-2" />
                    添加奖项
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {eventSettings.prizes.map((prize) => (
                      <div key={prize.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <Trophy className="h-5 w-5 text-yellow-500" />
                            <span className="font-medium">第{prize.rank}名 - {prize.title}</span>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingPrize(prize)}
                            >
                              <Edit3 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeletePrize(prize.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600">
                          <p><strong>奖金:</strong> {prize.amount}</p>
                          <p><strong>描述:</strong> {prize.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'schedule' && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">活动日程</h2>
                    <p className="text-gray-600">设置活动的详细时间安排</p>
                  </div>
                  <Button onClick={handleAddScheduleItem}>
                    <Plus className="h-4 w-4 mr-2" />
                    添加日程
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {eventSettings.schedule.map((item) => (
                      <div key={item.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <Clock className="h-5 w-5 text-blue-500" />
                            <span className="font-medium">{item.title}</span>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingSchedule(item)}
                            >
                              <Edit3 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteScheduleItem(item.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600">
                          <p><strong>时间:</strong> {item.time}</p>
                          <p><strong>地点:</strong> {item.location || '待定'}</p>
                          <p><strong>描述:</strong> {item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'rules' && (
              <Card>
                <CardHeader>
                  <h2 className="text-xl font-semibold">比赛规则</h2>
                  <p className="text-gray-600">设置比赛的规则和要求</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex space-x-2">
                      <Input
                        placeholder="输入新规则"
                        value={newRule}
                        onChange={(e) => setNewRule(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleAddRule()}
                      />
                      <Button onClick={handleAddRule}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="space-y-2">
                      {eventSettings.rules.map((rule, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="text-sm">{index + 1}. {rule}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteRule(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* 奖项编辑模态框 */}
      {editingPrize && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between">
              <h3 className="text-lg font-semibold">
                {editingPrize.id ? '编辑奖项' : '添加奖项'}
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditingPrize(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="排名"
                type="number"
                value={editingPrize.rank.toString()}
                onChange={(e) => setEditingPrize({ ...editingPrize, rank: parseInt(e.target.value) || 1 })}
              />
              <Input
                label="奖项名称"
                value={editingPrize.title}
                onChange={(e) => setEditingPrize({ ...editingPrize, title: e.target.value })}
                placeholder="例如：冠军奖"
              />
              <Input
                label="奖金金额"
                value={editingPrize.amount}
                onChange={(e) => setEditingPrize({ ...editingPrize, amount: e.target.value })}
                placeholder="例如：¥50,000"
              />
              <Textarea
                label="奖项描述"
                value={editingPrize.description}
                onChange={(e) => setEditingPrize({ ...editingPrize, description: e.target.value })}
                placeholder="描述这个奖项的评选标准"
                rows={3}
              />
              <div className="flex space-x-2">
                <Button onClick={handleSavePrize} className="flex-1">
                  保存
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setEditingPrize(null)}
                  className="flex-1"
                >
                  取消
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 日程编辑模态框 */}
      {editingSchedule && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between">
              <h3 className="text-lg font-semibold">
                {editingSchedule.id ? '编辑日程' : '添加日程'}
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditingSchedule(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="时间"
                type="datetime-local"
                value={editingSchedule.time}
                onChange={(e) => setEditingSchedule({ ...editingSchedule, time: e.target.value })}
              />
              <Input
                label="活动标题"
                value={editingSchedule.title}
                onChange={(e) => setEditingSchedule({ ...editingSchedule, title: e.target.value })}
                placeholder="例如：开幕式"
              />
              <Input
                label="地点"
                value={editingSchedule.location || ''}
                onChange={(e) => setEditingSchedule({ ...editingSchedule, location: e.target.value })}
                placeholder="例如：主会场"
              />
              <Textarea
                label="活动描述"
                value={editingSchedule.description}
                onChange={(e) => setEditingSchedule({ ...editingSchedule, description: e.target.value })}
                placeholder="描述这个活动的内容"
                rows={3}
              />
              <div className="flex space-x-2">
                <Button onClick={handleSaveScheduleItem} className="flex-1">
                  保存
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setEditingSchedule(null)}
                  className="flex-1"
                >
                  取消
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}