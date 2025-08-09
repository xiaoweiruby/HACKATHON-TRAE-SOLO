import React, { useState, useEffect } from 'react';
import { Search, Filter, Grid, List } from 'lucide-react';
import { useAppStore, initializeMockData } from '@/store';
import { ProjectCard } from '@/components/ProjectCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

/**
 * 项目展示页面
 * 展示所有参赛项目，支持搜索、筛选和排序
 */
export default function Projects() {
  const { projects } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTech, setSelectedTech] = useState<string>('');
  const [sortBy, setSortBy] = useState<'latest' | 'score' | 'popular'>('latest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // 初始化模拟数据
  useEffect(() => {
    if (projects.length === 0) {
      initializeMockData();
    }
  }, [projects.length]);

  // 获取所有技术栈
  const allTechStacks = Array.from(
    new Set(projects.flatMap(project => project.techStack))
  ).sort();

  // 过滤和排序项目
  const filteredProjects = projects
    .filter(project => {
      const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          project.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesTech = !selectedTech || project.techStack.includes(selectedTech);
      return matchesSearch && matchesTech;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return b.averageScore - a.averageScore;
        case 'popular':
          return b.comments.length - a.comments.length;
        case 'latest':
        default:
          return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
      }
    });

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 页面标题 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            参赛项目展示
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            探索来自全国各地开发者的创新作品，每个项目都代表着独特的创意和技术实现
          </p>
        </div>

        {/* 搜索和筛选栏 */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4 items-center">
              {/* 搜索框 */}
              <div className="flex-1 w-full lg:w-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <Input
                    type="text"
                    placeholder="搜索项目名称或描述..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* 技术栈筛选 */}
              <div className="w-full lg:w-48">
                <select
                  value={selectedTech}
                  onChange={(e) => setSelectedTech(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-trae-green-500 focus:border-transparent"
                >
                  <option value="">所有技术栈</option>
                  {allTechStacks.map(tech => (
                    <option key={tech} value={tech}>{tech}</option>
                  ))}
                </select>
              </div>

              {/* 排序选择 */}
              <div className="w-full lg:w-32">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-trae-green-500 focus:border-transparent"
                >
                  <option value="latest">最新提交</option>
                  <option value="score">评分最高</option>
                  <option value="popular">最受欢迎</option>
                </select>
              </div>

              {/* 视图模式切换 */}
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'p-2 transition-colors duration-200',
                    viewMode === 'grid'
                      ? 'bg-trae-green-500 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  )}
                >
                  <Grid size={20} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'p-2 transition-colors duration-200',
                    viewMode === 'list'
                      ? 'bg-trae-green-500 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  )}
                >
                  <List size={20} />
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 结果统计 */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600">
            共找到 <span className="font-semibold text-gray-900">{filteredProjects.length}</span> 个项目
          </p>
          
          {/* 清除筛选 */}
          {(searchTerm || selectedTech) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchTerm('');
                setSelectedTech('');
              }}
            >
              清除筛选
            </Button>
          )}
        </div>

        {/* 项目列表 */}
        {filteredProjects.length > 0 ? (
          <div className={cn(
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-6'
          )}>
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={`${project.id}-${index}`}
                project={project}
                className={viewMode === 'list' ? 'flex flex-col md:flex-row' : ''}
              />
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-gray-400 mb-4">
                <Search size={48} className="mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                没有找到匹配的项目
              </h3>
              <p className="text-gray-600 mb-4">
                尝试调整搜索条件或筛选选项
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedTech('');
                }}
              >
                清除所有筛选
              </Button>
            </CardContent>
          </Card>
        )}

        {/* 加载更多按钮 (预留) */}
        {filteredProjects.length > 0 && filteredProjects.length >= 12 && (
          <div className="text-center mt-12">
            <Button variant="outline" size="lg">
              加载更多项目
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}