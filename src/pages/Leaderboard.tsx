import React, { useEffect, useState } from 'react';
import { Trophy, Medal, Award, Star, Users, Calendar, ExternalLink, Github } from 'lucide-react';
import { useAppStore, initializeMockData, Project } from '@/store';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

/**
 * 排行榜页面
 * 展示项目排名、获奖信息和颁奖仪式
 */
export default function Leaderboard() {
  const { projects, getProjectsByScore } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'ai' | 'web' | 'mobile'>('all');

  // 初始化模拟数据
  useEffect(() => {
    if (projects.length === 0) {
      initializeMockData();
    }
  }, [projects.length]);

  const rankedProjects = getProjectsByScore();
  
  // 根据分类筛选项目
  const filteredProjects = rankedProjects.filter(project => {
    if (selectedCategory === 'all') return true;
    // 简单的分类逻辑，实际应用中可能需要更复杂的分类
    const techStack = project.techStack.join(' ').toLowerCase();
    switch (selectedCategory) {
      case 'ai':
        return techStack.includes('ai') || techStack.includes('machine learning') || techStack.includes('openai');
      case 'web':
        return techStack.includes('react') || techStack.includes('vue') || techStack.includes('node');
      case 'mobile':
        return techStack.includes('react native') || techStack.includes('flutter') || techStack.includes('ios') || techStack.includes('android');
      default:
        return true;
    }
  });

  /**
   * 获取排名徽章组件
   */
  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="flex items-center space-x-2 text-yellow-600">
          <Trophy size={24} className="text-yellow-500" />
          <span className="font-bold text-lg">冠军</span>
        </div>
      );
    } else if (rank === 2) {
      return (
        <div className="flex items-center space-x-2 text-gray-600">
          <Medal size={24} className="text-gray-400" />
          <span className="font-bold text-lg">亚军</span>
        </div>
      );
    } else if (rank === 3) {
      return (
        <div className="flex items-center space-x-2 text-orange-600">
          <Award size={24} className="text-orange-500" />
          <span className="font-bold text-lg">季军</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center space-x-2 text-gray-500">
          <span className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center font-bold">
            {rank}
          </span>
          <span className="font-medium">第{rank}名</span>
        </div>
      );
    }
  };

  /**
   * 获取奖金信息
   * 更新后的奖金数额
   */
  const getPrizeInfo = (rank: number) => {
    switch (rank) {
      case 1: return { amount: '¥2,000', title: '一等奖' };
      case 2: return { amount: '¥1,500', title: '二等奖' };
      case 3: return { amount: '¥1,000', title: '三等奖' };
      default: return rank <= 10 ? { amount: 'TRAE周边礼包', title: '优秀奖' } : null;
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

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 页面标题 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🏆 实时排行榜
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            基于评委专业评分的实时排名，展示最优秀的参赛作品
          </p>
        </div>

        {/* 分类筛选 */}
        <div className="flex justify-center mb-8">
          <div className="flex space-x-2 bg-white rounded-lg p-1 shadow-sm border">
            {[
              { key: 'all', label: '全部项目' },
              { key: 'ai', label: 'AI/机器学习' },
              { key: 'web', label: 'Web应用' },
              { key: 'mobile', label: '移动应用' }
            ].map(category => (
              <button
                key={category.key}
                onClick={() => setSelectedCategory(category.key as any)}
                className={cn(
                  'px-4 py-2 rounded-md text-sm font-medium transition-all duration-200',
                  selectedCategory === category.key
                    ? 'bg-trae-green-500 text-white shadow-sm'
                    : 'text-gray-600 hover:text-trae-green-600 hover:bg-trae-green-50'
                )}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        {/* 前三名特殊展示 */}
        {filteredProjects.length >= 3 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
              🎉 获奖项目
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* 亚军 */}
              <div className="order-1 md:order-1">
                <TopProjectCard project={filteredProjects[1]} rank={2} />
              </div>
              {/* 冠军 */}
              <div className="order-2 md:order-2">
                <TopProjectCard project={filteredProjects[0]} rank={1} isWinner />
              </div>
              {/* 季军 */}
              <div className="order-3 md:order-3">
                <TopProjectCard project={filteredProjects[2]} rank={3} />
              </div>
            </div>
          </div>
        )}

        {/* 完整排行榜 */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            完整排行榜
          </h2>
          <div className="space-y-4">
            {filteredProjects.map((project, index) => {
              const rank = index + 1;
              const prizeInfo = getPrizeInfo(rank);
              
              return (
                <Card key={project.id} className={cn(
                  'transition-all duration-200 hover:shadow-lg',
                  rank <= 3 && 'ring-2 ring-opacity-50',
                  rank === 1 && 'ring-yellow-400 bg-gradient-to-r from-yellow-50 to-orange-50',
                  rank === 2 && 'ring-gray-400 bg-gradient-to-r from-gray-50 to-gray-100',
                  rank === 3 && 'ring-orange-400 bg-gradient-to-r from-orange-50 to-red-50'
                )}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-6 flex-1">
                        {/* 排名 */}
                        <div className="flex-shrink-0">
                          {getRankBadge(rank)}
                        </div>

                        {/* 项目信息 */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="text-xl font-bold text-gray-900 mb-2">
                                {project.title}
                              </h3>
                              <p className="text-gray-600 mb-3 line-clamp-2">
                                {project.description}
                              </p>
                              
                              {/* 技术栈 */}
                              <div className="flex flex-wrap gap-2 mb-3">
                                {project.techStack.slice(0, 4).map((tech, techIndex) => (
                                  <span
                                    key={techIndex}
                                    className="px-2 py-1 bg-trae-green-100 text-trae-green-800 text-xs font-medium rounded-full"
                                  >
                                    {tech}
                                  </span>
                                ))}
                              </div>

                              {/* 项目统计 */}
                              <div className="flex items-center space-x-4 text-sm text-gray-500">
                                <div className="flex items-center space-x-1">
                                  <Users size={14} />
                                  <span>{project.teamMembers.length}人团队</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Calendar size={14} />
                                  <span>{formatDate(project.submittedAt)}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Star size={14} className="text-yellow-500" />
                                  <span>{project.scores.length}个评分</span>
                                </div>
                              </div>
                            </div>

                            {/* 评分和奖金 */}
                            <div className="text-right ml-4">
                              <div className="text-3xl font-bold text-trae-green-600 mb-1">
                                {project.averageScore > 0 ? project.averageScore.toFixed(1) : 'N/A'}
                              </div>
                              <div className="text-sm text-gray-500 mb-2">平均分</div>
                              
                              {prizeInfo && (
                                <div className="bg-trae-green-100 text-trae-green-800 px-3 py-1 rounded-full text-sm font-medium">
                                  {prizeInfo.title} {prizeInfo.amount}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 操作按钮 */}
                      <div className="flex items-center space-x-2 ml-4">
                        {project.demoUrl && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-gray-500 hover:text-trae-green-600 transition-colors duration-200"
                          >
                            <ExternalLink size={18} />
                          </a>
                        )}
                        {project.codeUrl && (
                          <a
                            href={project.codeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-gray-500 hover:text-gray-900 transition-colors duration-200"
                          >
                            <Github size={18} />
                          </a>
                        )}
                        <Button variant="outline" size="sm">
                          查看详情
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* 颁奖仪式信息 */}
        <Card className="bg-gradient-to-r from-trae-green-600 to-trae-green-700 text-white">
          <CardContent className="p-8 text-center">
            <Trophy size={48} className="mx-auto mb-4 text-yellow-300" />
            <h2 className="text-2xl font-bold mb-4">
              🎊 颁奖仪式
            </h2>
            <p className="text-lg mb-6 text-trae-green-100">
              颁奖仪式将于 2025年8月11日 下午3:00 线上线下同步举行
              <br />
              获奖团队将获得奖金、证书和实习机会
            </p>
            <Button className="bg-white text-trae-green-600 hover:bg-gray-100">
              预约参加颁奖仪式
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/**
 * 前三名项目卡片组件
 */
interface TopProjectCardProps {
  project: Project;
  rank: number;
  isWinner?: boolean;
}

const TopProjectCard: React.FC<TopProjectCardProps> = ({ project, rank, isWinner = false }) => {
  const getBadgeColor = (rank: number) => {
    switch (rank) {
      case 1: return 'from-yellow-400 to-yellow-500';
      case 2: return 'from-gray-300 to-gray-400';
      case 3: return 'from-orange-400 to-orange-500';
      default: return 'from-trae-green-400 to-trae-green-500';
    }
  };

  const getPrizeAmount = (rank: number) => {
    switch (rank) {
      case 1: return '¥2,000';
      case 2: return '¥1,500';
      case 3: return '¥1,000';
      default: return 'TRAE周边礼包';
    }
  };

  return (
    <Card className={cn(
      'relative overflow-hidden transition-all duration-300 hover:scale-105',
      isWinner && 'ring-4 ring-yellow-400 ring-opacity-50 shadow-2xl'
    )}>
      {/* 排名徽章 */}
      <div className={cn(
        'absolute top-4 left-4 w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg z-10 bg-gradient-to-r',
        getBadgeColor(rank)
      )}>
        {rank}
      </div>

      {/* 项目图片 */}
      {project.imageUrl && (
        <div className="relative h-48 overflow-hidden">
          <img
            src={project.imageUrl}
            alt={project.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        </div>
      )}

      <CardContent className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
          {project.title}
        </h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
          {project.description}
        </p>
        
        {/* 评分 */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-1">
            <Star size={16} className="text-yellow-500 fill-current" />
            <span className="font-bold text-lg">
              {project.averageScore > 0 ? project.averageScore.toFixed(1) : 'N/A'}
            </span>
            <span className="text-gray-500 text-sm">({project.scores.length})</span>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-trae-green-600">
              {getPrizeAmount(rank)}
            </div>
            <div className="text-xs text-gray-500">奖金</div>
          </div>
        </div>

        {/* 团队信息 */}
        <div className="flex items-center justify-between">
          <div className="flex -space-x-2">
            {project.teamMembers.slice(0, 3).map((member, index) => (
              <div
                key={member.id}
                className="w-8 h-8 bg-gradient-to-r from-trae-green-500 to-trae-green-600 rounded-full flex items-center justify-center text-white text-xs font-medium border-2 border-white"
                title={member.name}
              >
                {member.name.charAt(0)}
              </div>
            ))}
          </div>
          <Button variant="outline" size="sm">
            查看详情
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};