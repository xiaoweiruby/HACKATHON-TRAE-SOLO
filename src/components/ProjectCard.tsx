import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, Star, ExternalLink, Github } from 'lucide-react';
import { Project } from '@/store';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface ProjectCardProps {
  project: Project;
  showRanking?: boolean;
  rank?: number;
  className?: string;
}

/**
 * 项目卡片组件
 * 用于展示项目的基本信息、评分、团队等
 * @param project - 项目数据
 * @param showRanking - 是否显示排名
 * @param rank - 排名位置
 * @param className - 额外的CSS类名
 */
export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  showRanking = false,
  rank,
  className
}) => {
  /**
   * 获取排名徽章样式
   */
  const getRankBadgeStyle = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900';
    if (rank === 2) return 'bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800';
    if (rank === 3) return 'bg-gradient-to-r from-orange-400 to-orange-500 text-orange-900';
    return 'bg-gradient-to-r from-trae-green-500 to-trae-green-600 text-white';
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
    <Card hover className={cn('relative overflow-hidden', className)}>
      {/* 排名徽章 */}
      {showRanking && rank && (
        <div className={cn(
          'absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold z-10',
          getRankBadgeStyle(rank)
        )}>
          {rank}
        </div>
      )}

      {/* 项目图片 */}
      {project.imageUrl && (
        <div className="relative h-48 overflow-hidden">
          <img
            src={project.imageUrl}
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </div>
      )}

      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
              {project.title}
            </h3>
            <p className="text-gray-600 text-sm line-clamp-3">
              {project.description}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 技术栈标签 */}
        <div className="flex flex-wrap gap-2">
          {project.techStack.slice(0, 4).map((tech, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-trae-green-100 text-trae-green-800 text-xs font-medium rounded-full"
            >
              {tech}
            </span>
          ))}
          {project.techStack.length > 4 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
              +{project.techStack.length - 4}
            </span>
          )}
        </div>

        {/* 项目统计信息 */}
        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <Users size={14} />
              <span>{project.teamMembers.length}人团队</span>
            </div>
            <div className="flex items-center space-x-1">
              <Calendar size={14} />
              <span>{formatDate(project.submittedAt)}</span>
            </div>
          </div>
          
          {/* 评分显示 */}
          {project.scores.length > 0 && (
            <div className="flex items-center space-x-1">
              <Star size={14} className="text-yellow-500 fill-current" />
              <span className="font-medium text-gray-900">
                {project.averageScore.toFixed(1)}
              </span>
              <span className="text-gray-400">({project.scores.length})</span>
            </div>
          )}
        </div>

        {/* 团队成员头像 */}
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">团队:</span>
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
            {project.teamMembers.length > 3 && (
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 text-xs font-medium border-2 border-white">
                +{project.teamMembers.length - 3}
              </div>
            )}
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {/* 外部链接 */}
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-gray-500 hover:text-trae-green-600 transition-colors duration-200"
              title="查看演示"
            >
              <ExternalLink size={16} />
            </a>
          )}
          {project.codeUrl && (
            <a
              href={project.codeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-gray-500 hover:text-gray-900 transition-colors duration-200"
              title="查看代码"
            >
              <Github size={16} />
            </a>
          )}
        </div>

        {/* 查看详情按钮 */}
        <Link to={`/projects/${project.id}`}>
          <Button variant="outline" size="sm">
            查看详情
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
};