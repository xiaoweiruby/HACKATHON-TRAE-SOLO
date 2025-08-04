import { create } from 'zustand';

// 用户角色类型
export type UserRole = 'participant' | 'user' | 'judge' | 'admin';

// 用户接口
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: UserRole;
  createdAt: Date;
  location?: string;
  bio?: string;
  company?: string;
}

// 项目接口
export interface Project {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  teamMembers: TeamMember[];
  submittedBy: string;
  submittedAt: Date;
  demoUrl?: string;
  codeUrl?: string;
  imageUrl?: string;
  scores: Score[];
  averageScore: number;
  comments: Comment[];
}

// 团队成员接口
export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
}

// 评分接口
export interface Score {
  id: string;
  projectId: string;
  judgeId: string;
  judgeName: string;
  criteria: {
    innovation: number;
    technical: number;
    design: number;
    presentation: number;
  };
  score: number;
  feedback?: string;
  createdAt: Date;
  submittedAt: Date;
}

// 评论接口
export interface Comment {
  id: string;
  projectId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: Date;
  replies: Reply[];
  likes: number;
  likedBy: string[];
}

// 回复接口
export interface Reply {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: Date;
}

// 应用状态接口
interface AppState {
  // 用户相关
  currentUser: User | null;
  users: User[];
  
  // 项目相关
  projects: Project[];
  
  // UI状态
  isLoading: boolean;
  
  // 操作方法
  setCurrentUser: (user: User | null) => void;
  updateUser: (updatedUser: Partial<User>) => void;
  addUser: (user: User) => void;
  deleteUser: (userId: string) => void;
  addProject: (project: Project) => void;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  addScore: (score: Score) => void;
  addComment: (comment: Comment) => void;
  addReply: (commentId: string, reply: Reply) => void;
  likeComment: (commentId: string, userId: string) => void;
  setLoading: (loading: boolean) => void;
  
  // 计算方法
  getProjectsByScore: () => Project[];
  getTopProjects: (limit: number) => Project[];
  getUserProjects: (userId: string) => Project[];
  getProjectComments: (projectId: string) => Comment[];
}

// 创建store
export const useAppStore = create<AppState>((set, get) => ({
  // 初始状态
  currentUser: null,
  users: [],
  projects: [],
  isLoading: false,
  
  // 用户操作
  setCurrentUser: (user) => set({ currentUser: user }),
  
  updateUser: (updatedUser) => set((state) => ({
    currentUser: state.currentUser ? { ...state.currentUser, ...updatedUser } : null,
    users: state.users.map(user => 
      user.id === state.currentUser?.id ? { ...user, ...updatedUser } : user
    )
  })),
  
  addUser: (user: User) => set((state) => ({
    users: [...state.users, user]
  })),
  
  deleteUser: (userId: string) => set((state) => ({
    users: state.users.filter(user => user.id !== userId)
  })),
  
  // 项目操作
  addProject: (project) => set((state) => ({
    projects: [...state.projects, project]
  })),
  
  updateProject: (projectId, updates) => set((state) => ({
    projects: state.projects.map(project => 
      project.id === projectId ? { ...project, ...updates } : project
    )
  })),
  
  // 评分操作
  addScore: (score) => set((state) => {
    const projects = state.projects.map(project => {
      if (project.id === score.projectId) {
        const newScores = [...project.scores, score];
        const averageScore = newScores.reduce((sum, s) => sum + s.score, 0) / newScores.length;
        return {
          ...project,
          scores: newScores,
          averageScore: Math.round(averageScore * 10) / 10
        };
      }
      return project;
    });
    return { projects };
  }),
  
  // 评论操作
  addComment: (comment) => set((state) => ({
    projects: state.projects.map(project => 
      project.id === comment.projectId 
        ? { ...project, comments: [...project.comments, comment] }
        : project
    )
  })),
  
  addReply: (commentId, reply) => set((state) => ({
    projects: state.projects.map(project => ({
      ...project,
      comments: project.comments.map(comment => 
        comment.id === commentId 
          ? { ...comment, replies: [...comment.replies, reply] }
          : comment
      )
    }))
  })),
  
  likeComment: (commentId, userId) => set((state) => ({
    projects: state.projects.map(project => ({
      ...project,
      comments: project.comments.map(comment => {
        if (comment.id === commentId) {
          const isLiked = comment.likedBy.includes(userId);
          return {
            ...comment,
            likes: isLiked ? comment.likes - 1 : comment.likes + 1,
            likedBy: isLiked 
              ? comment.likedBy.filter(id => id !== userId)
              : [...comment.likedBy, userId]
          };
        }
        return comment;
      })
    }))
  })),
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  // 计算方法
  getProjectsByScore: () => {
    const { projects } = get();
    return [...projects].sort((a, b) => b.averageScore - a.averageScore);
  },
  
  getTopProjects: (limit) => {
    const { getProjectsByScore } = get();
    return getProjectsByScore().slice(0, limit);
  },
  
  getUserProjects: (userId) => {
    const { projects } = get();
    return projects.filter(project => project.submittedBy === userId);
  },
  
  getProjectComments: (projectId) => {
    const { projects } = get();
    const project = projects.find(p => p.id === projectId);
    return project?.comments || [];
  }
}));

// 模拟数据初始化
export const initializeMockData = () => {
  const store = useAppStore.getState();
  
  // 添加模拟用户
  const mockUsers: User[] = [
    {
      id: '1',
      email: 'admin@hackathon.com',
      name: '管理员',
      role: 'admin',
      createdAt: new Date('2024-01-01')
    },
    {
      id: '2',
      email: 'judge1@hackathon.com',
      name: '评委张老师',
      role: 'judge',
      createdAt: new Date('2024-01-02')
    },
    {
      id: '3',
      email: 'participant1@hackathon.com',
      name: '参赛者小明',
      role: 'participant',
      createdAt: new Date('2024-01-03')
    }
  ];
  
  mockUsers.forEach(user => store.addUser(user));
  
  // 添加模拟项目
  const mockProjects: Project[] = [
    {
      id: '1',
      title: 'AI智能助手',
      description: '基于大语言模型的智能编程助手，帮助开发者提高编码效率',
      techStack: ['React', 'Node.js', 'OpenAI API', 'TypeScript'],
      teamMembers: [
        { id: '1', name: '小明', role: '前端开发', email: 'xiaoming@example.com' },
        { id: '2', name: '小红', role: '后端开发', email: 'xiaohong@example.com' }
      ],
      submittedBy: '3',
      submittedAt: new Date('2024-01-10'),
      demoUrl: 'https://demo.example.com',
      codeUrl: 'https://github.com/example/ai-assistant',
      imageUrl: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=AI%20programming%20assistant%20interface%20modern%20clean%20design&image_size=landscape_16_9',
      scores: [
        {
          id: '1',
          projectId: '1',
          judgeId: '2',
          judgeName: '评委张老师',
          criteria: {
            innovation: 8,
            technical: 9,
            design: 8,
            presentation: 8
          },
          score: 8.25,
          feedback: '技术实现优秀，创新点突出',
          createdAt: new Date('2024-01-15'),
          submittedAt: new Date('2024-01-15')
        }
      ],
      averageScore: 8.25,
      comments: [
        {
          id: '1',
          projectId: '1',
          userId: '3',
          userName: '参赛者小明',
          content: '这个项目很有创意！界面也很漂亮。',
          createdAt: new Date('2024-01-16'),
          replies: [],
          likes: 2,
          likedBy: ['1', '2']
        }
      ]
    },
    {
      id: '2',
      title: '环保监测平台',
      description: '实时监测环境数据，为环保决策提供数据支持',
      techStack: ['Vue.js', 'Python', 'IoT', 'MongoDB'],
      teamMembers: [
        { id: '3', name: '小李', role: '全栈开发', email: 'xiaoli@example.com' }
      ],
      submittedBy: '3',
      submittedAt: new Date('2024-01-11'),
      imageUrl: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=environmental%20monitoring%20dashboard%20green%20technology&image_size=landscape_16_9',
      scores: [],
      averageScore: 0,
      comments: []
    }
  ];
  
  mockProjects.forEach(project => store.addProject(project));
};