import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Users, Calendar, ArrowRight, Star, Award } from 'lucide-react';
import { useAppStore, initializeMockData } from '@/store';
import { ProjectCard } from '@/components/ProjectCard';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import Countdown from '@/components/Countdown';

/**
 * 首页组件
 * 包含活动横幅、项目展示区、排行榜预览等模块
 */
export default function Home() {
  const { projects, getTopProjects } = useAppStore();
  const [timeLeft, setTimeLeft] = useState({
    days: 8,
    hours: 10,
    minutes: 30,
    seconds: 0
  });

  // 初始化模拟数据
  useEffect(() => {
    if (projects.length === 0) {
      initializeMockData();
    }
  }, [projects.length]);

  // 倒计时效果
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const topProjects = getTopProjects(3);
  const featuredProjects = projects.slice(0, 6);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 活动横幅 */}
      <section className="relative bg-trae-gradient text-white overflow-hidden">
        <div className="absolute inset-0 bg-trae-dark-gradient opacity-80" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.05%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%222%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-30" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            {/* Logo */}
            <div className="mb-8">
              <img 
                src="/favicon.svg" 
                alt="TRAE SOLO Logo" 
                className="w-24 h-24 md:w-32 md:h-32 mx-auto"
              />
            </div>
            
            <h1 className="text-6xl md:text-8xl font-bold mb-6">
              <span className="bg-gradient-to-r from-trae-green-300 to-trae-green-100 bg-clip-text text-transparent">TRAE SOLO </span>
              <span className="text-white">HACKATHON</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-trae-green-100 max-w-3xl mx-auto">
              🚀 TRAE SOLO专属黑客马拉松，展现个人技术实力！
              <br />
              💡 Connect Explorer，开启无限可能的编程之旅。
            </p>
            
            {/* 活动时间和倒计时 */}
            <div className="mb-8">
              <div className="bg-trae-green-900/30 backdrop-blur-sm rounded-xl p-6 border border-trae-green-400/20">
                <div className="text-center mb-6">
                  <div className="text-lg text-trae-green-200 mb-2">活动时间</div>
                  <div className="text-3xl font-bold text-white mb-1">8月10日 10:30</div>
                  <div className="text-sm text-trae-green-300">周六上午，准时开始</div>
                </div>
                
                {/* 倒计时组件 */}
                <div className="border-t border-trae-green-400/20 pt-6">
                  <div className="text-lg text-trae-green-200 mb-4">距离活动开始还有</div>
                  <Countdown 
                    targetDate={new Date('2024-08-10T10:30:00')} 
                    className="justify-center"
                  />
                </div>
              </div>
            </div>

            {/* 奖项信息 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 max-w-2xl mx-auto">
              <div className="bg-trae-green-800/40 backdrop-blur-sm rounded-lg p-4 border border-trae-green-400/30">
                <div className="text-center">
                  <Award className="text-yellow-300 mx-auto mb-2" size={24} />
                  <div className="text-lg font-bold text-white">一等奖</div>
                  <div className="text-2xl font-bold text-trae-green-300">¥2,000</div>
                </div>
              </div>
              <div className="bg-trae-green-800/40 backdrop-blur-sm rounded-lg p-4 border border-trae-green-400/30">
                <div className="text-center">
                  <Award className="text-gray-300 mx-auto mb-2" size={24} />
                  <div className="text-lg font-bold text-white">二等奖</div>
                  <div className="text-2xl font-bold text-trae-green-300">¥1,500</div>
                </div>
              </div>
              <div className="bg-trae-green-800/40 backdrop-blur-sm rounded-lg p-4 border border-trae-green-400/30">
                <div className="text-center">
                  <Award className="text-orange-300 mx-auto mb-2" size={24} />
                  <div className="text-lg font-bold text-white">三等奖</div>
                  <div className="text-2xl font-bold text-trae-green-300">¥1,000</div>
                </div>
              </div>
            </div>
            
            {/* 活动信息 */}
            <div className="flex flex-wrap justify-center items-center gap-8 mb-8 text-lg">
              <div className="flex items-center space-x-2">
                <Users className="text-trae-green-300" size={24} />
                <span>已有 {projects.length * 3} 人参与</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="text-trae-green-300" size={24} />
                <span>报名截止: 8月9日</span>
              </div>
            </div>

            {/* CTA按钮 */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/submit">
                <Button size="lg" className="bg-trae-green-500 text-white hover:bg-trae-green-600 shadow-xl border-0">
                  立即报名参赛
                  <ArrowRight className="ml-2" size={20} />
                </Button>
              </Link>
              <Link to="/projects">
                <Button variant="outline" size="lg" className="border-trae-green-300 text-trae-green-100 hover:bg-trae-green-500/20">
                  浏览参赛项目
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 排行榜预览 */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              🏆 实时排行榜
            </h2>
            <p className="text-lg text-gray-600">
              基于评委评分的实时排名，每个项目都有机会登顶！
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {topProjects.map((project, index) => (
              <ProjectCard
                key={`${project.id}-${index}`}
                project={project}
                showRanking
                rank={index + 1}
                className={index === 0 ? 'ring-2 ring-yellow-400 ring-opacity-50' : ''}
              />
            ))}
          </div>

          <div className="text-center">
            <Link to="/leaderboard">
              <Button variant="primary" size="lg" className="bg-trae-green-600 hover:bg-trae-green-700">
                查看完整排行榜
                <Trophy className="ml-2" size={20} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 项目展示区 */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              💡 精选项目
            </h2>
            <p className="text-lg text-gray-600">
              来自全国各地开发者的创新作品，涵盖AI、区块链、IoT等前沿技术
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {featuredProjects.map((project) => (
              <ProjectCard key={`featured-${project.id}`} project={project} />
            ))}
          </div>

          <div className="text-center">
            <Link to="/projects">
              <Button variant="outline" size="lg">
                查看所有项目
                <ArrowRight className="ml-2" size={20} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 活动统计 */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <Card className="text-center border-trae-green-200">
              <CardContent className="pt-6">
                <div className="text-4xl font-bold text-trae-green-600 mb-2">
                  {projects.length}
                </div>
                <div className="text-gray-600">参赛项目</div>
              </CardContent>
            </Card>
            
            <Card className="text-center border-trae-green-200">
              <CardContent className="pt-6">
                <div className="text-4xl font-bold text-trae-green-600 mb-2">
                  {projects.reduce((sum, p) => sum + p.teamMembers.length, 0)}
                </div>
                <div className="text-gray-600">参赛选手</div>
              </CardContent>
            </Card>
            
            <Card className="text-center border-trae-green-200">
              <CardContent className="pt-6">
                <div className="text-4xl font-bold text-trae-green-600 mb-2">
                  {projects.reduce((sum, p) => sum + p.scores.length, 0)}
                </div>
                <div className="text-gray-600">评委评分</div>
              </CardContent>
            </Card>
            
            <Card className="text-center border-trae-green-200">
              <CardContent className="pt-6">
                <div className="text-4xl font-bold text-trae-green-600 mb-2">
                  ¥4.5K
                </div>
                <div className="text-gray-600">奖金池</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}