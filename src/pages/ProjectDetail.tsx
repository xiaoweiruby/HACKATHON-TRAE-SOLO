import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, ExternalLink, Github, Calendar, Users, MessageCircle, Award, ArrowLeft, ThumbsUp, Reply } from 'lucide-react';
import { useAppStore, Comment, Reply as ReplyType, Score } from '@/store';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { cn, generateId } from '@/lib/utils';

/**
 * 项目详情页面
 * 展示项目完整信息、评分、评论等
 */
export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { projects, currentUser, addScore, addComment, addReply } = useAppStore();
  
  const [project, setProject] = useState(projects.find(p => p.id === id));
  const [userScore, setUserScore] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'comments' | 'scores'>('overview');
  const [isSubmittingScore, setIsSubmittingScore] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  useEffect(() => {
    const updatedProject = projects.find(p => p.id === id);
    setProject(updatedProject);
  }, [projects, id]);

  // 如果项目不存在，显示404
  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="text-center p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              项目不存在
            </h2>
            <p className="text-gray-600 mb-6">
              您访问的项目可能已被删除或不存在
            </p>
            <Button onClick={() => navigate('/projects')}>
              返回项目列表
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  /**
   * 提交评分
   */
  const handleSubmitScore = async () => {
    if (!currentUser || userScore === 0) return;
    
    setIsSubmittingScore(true);
    
    try {
      // 模拟提交延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const score: Score = {
        id: generateId(),
        projectId: project.id,
        judgeId: currentUser.id,
        judgeName: currentUser.name,
        criteria: {
          innovation: Math.round(userScore),
          technical: Math.round(userScore),
          design: Math.round(userScore),
          presentation: Math.round(userScore),
        },
        score: userScore,
        feedback: '',
        createdAt: new Date(),
        submittedAt: new Date(),
      };
      
      addScore(score);
      setUserScore(0);
    } catch (error) {
      console.error('评分提交失败:', error);
    } finally {
      setIsSubmittingScore(false);
    }
  };

  /**
   * 提交评论
   */
  const handleSubmitComment = async () => {
    if (!currentUser || !newComment.trim()) return;
    
    setIsSubmittingComment(true);
    
    try {
      // 模拟提交延迟
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const comment: Comment = {
        id: generateId(),
        projectId: project.id,
        userId: currentUser.id,
        userName: currentUser.name,
        content: newComment,
        createdAt: new Date(),
        replies: [],
        likes: 0,
        likedBy: [],
      };
      
      addComment(comment);
      setNewComment('');
    } catch (error) {
      console.error('评论提交失败:', error);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  /**
   * 提交回复
   */
  const handleSubmitReply = async (commentId: string) => {
    if (!currentUser || !replyContent.trim()) return;
    
    try {
      const reply: ReplyType = {
        id: Date.now().toString(),
        userId: currentUser.id,
        userName: currentUser.name,
        content: replyContent.trim(),
        createdAt: new Date()
      };
      
      addReply(commentId, reply);
      setReplyContent('');
      setReplyingTo(null);
    } catch (error) {
      console.error('回复提交失败:', error);
    }
  };

  /**
   * 格式化日期
   */
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  /**
   * 获取用户已提交的评分
   */
  const getUserSubmittedScore = () => {
    if (!currentUser) return null;
    return project.scores.find(score => score.judgeId === currentUser.id);
  };

  const submittedScore = getUserSubmittedScore();
  const canScore = currentUser?.role === 'judge' && !submittedScore;
  const canComment = !!currentUser;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 返回按钮 */}
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6"
        >
          <ArrowLeft size={16} className="mr-2" />
          返回
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 主要内容 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 项目头部信息 */}
            <Card>
              <CardContent className="p-8">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                      {project.title}
                    </h1>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
                      <div className="flex items-center">
                        <Calendar size={16} className="mr-1" />
                        {formatDate(project.submittedAt)}
                      </div>
                      <div className="flex items-center">
                        <Users size={16} className="mr-1" />
                        {project.teamMembers.length} 人团队
                      </div>
                      <div className="flex items-center">
                        <MessageCircle size={16} className="mr-1" />
                        {project.comments.length} 条评论
                      </div>
                    </div>
                  </div>
                  
                  {/* 评分显示 */}
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Star className="text-yellow-400 fill-current" size={24} />
                      <span className="text-2xl font-bold text-gray-900 ml-1">
                        {project.averageScore.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {project.scores.length} 位评委评分
                    </p>
                  </div>
                </div>

                {/* 项目图片 */}
                {project.imageUrl && (
                  <div className="mb-6">
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      className="w-full h-64 object-cover rounded-lg"
                    />
                  </div>
                )}

                {/* 项目描述 */}
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-3">
                    项目介绍
                  </h2>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {project.description}
                  </p>
                </div>

                {/* 技术栈 */}
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-3">
                    技术栈
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.map((tech, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 项目链接 */}
                {(project.demoUrl || project.codeUrl) && (
                  <div className="mb-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-3">
                      项目链接
                    </h2>
                    <div className="flex flex-wrap gap-3">
                      {project.demoUrl && (
                        <Button
                          variant="outline"
                          onClick={() => window.open(project.demoUrl, '_blank')}
                        >
                          <ExternalLink size={16} className="mr-2" />
                          在线演示
                        </Button>
                      )}
                      {project.codeUrl && (
                        <Button
                          variant="outline"
                          onClick={() => window.open(project.codeUrl, '_blank')}
                        >
                          <Github size={16} className="mr-2" />
                          源代码
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {/* 团队成员 */}
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-3">
                    团队成员
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {project.teamMembers.map((member, index) => (
                      <div key={member.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-medium">
                          {member.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{member.name}</div>
                          <div className="text-sm text-gray-600">{member.role}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 标签页 */}
            <Card>
              <CardHeader>
                <div className="flex space-x-1">
                  {[
                    { id: 'overview', label: '项目概览', icon: Award },
                    { id: 'comments', label: '评论讨论', icon: MessageCircle },
                    { id: 'scores', label: '评分详情', icon: Star }
                  ].map(tab => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={cn(
                          'flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors',
                          activeTab === tab.id
                            ? 'bg-blue-500 text-white'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                        )}
                      >
                        <Icon size={16} className="mr-2" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </CardHeader>
              
              <CardContent>
                {/* 项目概览 */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">
                          {project.averageScore.toFixed(1)}
                        </div>
                        <div className="text-sm text-gray-600">平均评分</div>
                      </div>
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">
                          {project.scores.length}
                        </div>
                        <div className="text-sm text-gray-600">评委评分</div>
                      </div>
                      <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">
                          {project.comments.length}
                        </div>
                        <div className="text-sm text-gray-600">评论数量</div>
                      </div>
                    </div>
                    
                    {/* 最新评论预览 */}
                    {project.comments.length > 0 && (
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-3">
                          最新评论
                        </h3>
                        <div className="space-y-3">
                          {project.comments.slice(0, 3).map(comment => (
                            <div key={comment.id} className="p-4 bg-gray-50 rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-medium text-gray-900">
                                  {comment.userName}
                                </span>
                                <span className="text-sm text-gray-500">
                                  {formatDate(comment.createdAt)}
                                </span>
                              </div>
                              <p className="text-gray-700">{comment.content}</p>
                            </div>
                          ))}
                        </div>
                        {project.comments.length > 3 && (
                          <Button
                            variant="ghost"
                            onClick={() => setActiveTab('comments')}
                            className="mt-3"
                          >
                            查看全部评论
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 评论讨论 */}
                {activeTab === 'comments' && (
                  <div className="space-y-6">
                    {/* 发表评论 */}
                    {canComment && (
                      <div className="border-b pb-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-3">
                          发表评论
                        </h3>
                        <Textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="分享您对这个项目的看法..."
                          rows={3}
                        />
                        <Button
                          onClick={handleSubmitComment}
                          disabled={!newComment.trim() || isSubmittingComment}
                          className="mt-3"
                        >
                          {isSubmittingComment ? '发布中...' : '发布评论'}
                        </Button>
                      </div>
                    )}

                    {/* 评论列表 */}
                    <div className="space-y-4">
                      {project.comments.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          暂无评论，快来发表第一条评论吧！
                        </div>
                      ) : (
                        project.comments.map(comment => (
                          <div key={comment.id} className="border-b pb-4 last:border-b-0">
                            <div className="flex items-start space-x-3">
                              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                                {comment.userName.charAt(0)}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-medium text-gray-900">
                                    {comment.userName}
                                  </span>
                                  <span className="text-sm text-gray-500">
                                    {formatDate(comment.createdAt)}
                                  </span>
                                </div>
                                <p className="text-gray-700 mb-2">{comment.content}</p>
                                
                                {/* 回复按钮 */}
                                {canComment && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                                  >
                                    <Reply size={14} className="mr-1" />
                                    回复
                                  </Button>
                                )}
                                
                                {/* 回复输入框 */}
                                {replyingTo === comment.id && (
                                  <div className="mt-3 space-y-2">
                                    <Textarea
                                      value={replyContent}
                                      onChange={(e) => setReplyContent(e.target.value)}
                                      placeholder="回复评论..."
                                      rows={2}
                                    />
                                    <div className="flex space-x-2">
                                      <Button
                                        size="sm"
                                        onClick={() => handleSubmitReply(comment.id)}
                                        disabled={!replyContent.trim()}
                                      >
                                        发布回复
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                          setReplyingTo(null);
                                          setReplyContent('');
                                        }}
                                      >
                                        取消
                                      </Button>
                                    </div>
                                  </div>
                                )}
                                
                                {/* 回复列表 */}
                                {comment.replies.length > 0 && (
                                  <div className="mt-3 space-y-2">
                                    {comment.replies.map(reply => (
                                      <div key={reply.id} className="flex items-start space-x-2 pl-4 border-l-2 border-gray-200">
                                        <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                                          {reply.userName.charAt(0)}
                                        </div>
                                        <div className="flex-1">
                                          <div className="flex items-center space-x-2 mb-1">
                                            <span className="text-sm font-medium text-gray-900">
                                              {reply.userName}
                                            </span>
                                            <span className="text-xs text-gray-500">
                                              {formatDate(reply.createdAt)}
                                            </span>
                                          </div>
                                          <p className="text-sm text-gray-700">{reply.content}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* 评分详情 */}
                {activeTab === 'scores' && (
                  <div className="space-y-6">
                    {/* 评分统计 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="text-center p-6 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg">
                        <div className="text-3xl font-bold mb-2">
                          {project.averageScore.toFixed(1)}
                        </div>
                        <div className="text-blue-100">平均评分</div>
                      </div>
                      <div className="text-center p-6 bg-gray-50 rounded-lg">
                        <div className="text-3xl font-bold text-gray-900 mb-2">
                          {project.scores.length}
                        </div>
                        <div className="text-gray-600">评委评分</div>
                      </div>
                    </div>

                    {/* 评分列表 */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">
                        评分详情
                      </h3>
                      {project.scores.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          暂无评分
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {project.scores.map(score => (
                            <div key={score.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                                  {score.judgeName.charAt(0)}
                                </div>
                                <div>
                                  <div className="font-medium text-gray-900">
                                    {score.judgeName}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {formatDate(score.submittedAt)}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Star className="text-yellow-400 fill-current" size={20} />
                                <span className="text-xl font-bold text-gray-900">
                                  {score.score}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* 侧边栏 */}
          <div className="space-y-6">
            {/* 评分卡片 */}
            {canScore && (
              <Card>
                <CardHeader>
                  <h3 className="text-lg font-bold text-gray-900">
                    评委评分
                  </h3>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        您的评分 (1-10分)
                      </label>
                      <div className="flex items-center space-x-2">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(score => (
                          <button
                            key={score}
                            onClick={() => setUserScore(score)}
                            className={cn(
                              'w-8 h-8 rounded-full text-sm font-medium transition-colors',
                              userScore >= score
                                ? 'bg-yellow-400 text-white'
                                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                            )}
                          >
                            {score}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <Button
                      onClick={handleSubmitScore}
                      disabled={userScore === 0 || isSubmittingScore}
                      className="w-full"
                    >
                      {isSubmittingScore ? '提交中...' : '提交评分'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 已评分显示 */}
            {submittedScore && (
              <Card>
                <CardHeader>
                  <h3 className="text-lg font-bold text-gray-900">
                    您的评分
                  </h3>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Star className="text-yellow-400 fill-current" size={32} />
                      <span className="text-3xl font-bold text-gray-900 ml-2">
                        {submittedScore.score}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      评分时间: {formatDate(submittedScore.submittedAt)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 项目统计 */}
            <Card>
              <CardHeader>
                <h3 className="text-lg font-bold text-gray-900">
                  项目统计
                </h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">提交时间</span>
                    <span className="font-medium">
                      {formatDate(project.submittedAt)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">团队人数</span>
                    <span className="font-medium">
                      {project.teamMembers.length} 人
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">技术栈</span>
                    <span className="font-medium">
                      {project.techStack.length} 项
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">评论数</span>
                    <span className="font-medium">
                      {project.comments.length} 条
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">评分数</span>
                    <span className="font-medium">
                      {project.scores.length} 个
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}