import { NextRequest, NextResponse } from 'next/server';

// 文章数据类型
interface Article {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content: string;
  coverImage?: string;
  categoryId: number;
  categoryName: string;
  tags: string[];
  status: 'draft' | 'published' | 'archived';
  featured: boolean;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  authorId: number;
  authorName: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// 分类数据类型
interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  parentId?: number;
  sort: number;
  articleCount: number;
}

// 模拟分类数据
const mockCategories: Category[] = [
  { id: 1, name: '技术分享', slug: 'tech', description: '技术相关文章', sort: 1, articleCount: 15 },
  { id: 2, name: '产品动态', slug: 'product', description: '产品更新和动态', sort: 2, articleCount: 8 },
  { id: 3, name: '行业资讯', slug: 'industry', description: '行业新闻和资讯', sort: 3, articleCount: 12 },
  { id: 4, name: '公司新闻', slug: 'company', description: '公司相关新闻', sort: 4, articleCount: 6 },
  { id: 5, name: '用户故事', slug: 'stories', description: '用户使用案例', sort: 5, articleCount: 4 },
];

// 模拟文章数据
const mockArticles: Article[] = [
  {
    id: 1,
    title: 'Next.js 15 新特性详解',
    slug: 'nextjs-15-features',
    summary: '深入了解 Next.js 15 带来的新功能和改进，包括 Turbopack、Server Components 等。',
    content: '# Next.js 15 新特性详解\n\nNext.js 15 是一个重要的版本更新...',
    coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
    categoryId: 1,
    categoryName: '技术分享',
    tags: ['Next.js', 'React', 'Web开发'],
    status: 'published',
    featured: true,
    viewCount: 1250,
    likeCount: 89,
    commentCount: 23,
    authorId: 1,
    authorName: '系统管理员',
    publishedAt: '2024-01-20T10:00:00Z',
    createdAt: '2024-01-18T14:30:00Z',
    updatedAt: '2024-01-20T10:00:00Z',
  },
  {
    id: 2,
    title: '产品 2.0 版本正式发布',
    slug: 'product-v2-release',
    summary: '我们很高兴地宣布产品 2.0 版本正式发布，带来了全新的用户界面和强大的功能。',
    content: '# 产品 2.0 版本正式发布\n\n经过几个月的开发...',
    coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
    categoryId: 2,
    categoryName: '产品动态',
    tags: ['产品发布', '新功能', '更新'],
    status: 'published',
    featured: true,
    viewCount: 890,
    likeCount: 67,
    commentCount: 15,
    authorId: 2,
    authorName: '产品经理',
    publishedAt: '2024-01-19T09:00:00Z',
    createdAt: '2024-01-17T16:20:00Z',
    updatedAt: '2024-01-19T09:00:00Z',
  },
  {
    id: 3,
    title: '2024年前端开发趋势预测',
    slug: 'frontend-trends-2024',
    summary: '分析2024年前端开发的主要趋势，包括框架选择、工具链演进和最佳实践。',
    content: '# 2024年前端开发趋势预测\n\n随着技术的不断发展...',
    coverImage: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800',
    categoryId: 3,
    categoryName: '行业资讯',
    tags: ['前端开发', '趋势', '2024'],
    status: 'published',
    featured: false,
    viewCount: 654,
    likeCount: 45,
    commentCount: 12,
    authorId: 3,
    authorName: '技术编辑',
    publishedAt: '2024-01-18T15:30:00Z',
    createdAt: '2024-01-16T11:45:00Z',
    updatedAt: '2024-01-18T15:30:00Z',
  },
  {
    id: 4,
    title: '公司获得新一轮融资',
    slug: 'company-funding-news',
    summary: '公司成功完成B轮融资，将用于产品研发和市场拓展。',
    content: '# 公司获得新一轮融资\n\n我们很高兴地宣布...',
    coverImage: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800',
    categoryId: 4,
    categoryName: '公司新闻',
    tags: ['融资', '公司新闻', '发展'],
    status: 'published',
    featured: false,
    viewCount: 432,
    likeCount: 28,
    commentCount: 8,
    authorId: 1,
    authorName: '系统管理员',
    publishedAt: '2024-01-17T14:00:00Z',
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-17T14:00:00Z',
  },
  {
    id: 5,
    title: '用户案例：如何提升团队协作效率',
    slug: 'user-story-team-collaboration',
    summary: '某科技公司使用我们的产品后，团队协作效率提升了300%。',
    content: '# 用户案例：如何提升团队协作效率\n\n客户背景...',
    coverImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800',
    categoryId: 5,
    categoryName: '用户故事',
    tags: ['用户案例', '团队协作', '效率'],
    status: 'draft',
    featured: false,
    viewCount: 0,
    likeCount: 0,
    commentCount: 0,
    authorId: 3,
    authorName: '技术编辑',
    createdAt: '2024-01-25T09:15:00Z',
    updatedAt: '2024-01-25T09:15:00Z',
  },
];

// 验证token
function validateToken(request: NextRequest) {
  const authorization = request.headers.get('authorization');
  
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return null;
  }

  const token = authorization.replace('Bearer ', '');
  
  try {
    if (token.startsWith('mock-token-')) {
      const parts = token.split('-');
      const userId = parseInt(parts[2]);
      return { id: userId };
    }
    return null;
  } catch (error) {
    return null;
  }
}

// 检查用户权限
function hasPermission(userId: number, permission: string): boolean {
  if (userId === 1) return true;
  
  const userPermissions: Record<number, string[]> = {
    2: ['content:read', 'content:create', 'content:update'], // 管理员
    3: ['content:read', 'content:create', 'content:update'], // 编辑员
    4: ['content:read'], // 普通用户只能查看
  };
  
  return userPermissions[userId]?.includes(permission) || false;
}

// GET - 获取文章列表
export async function GET(request: NextRequest) {
  try {
    const user = validateToken(request);
    if (!user) {
      return NextResponse.json(
        { success: false, code: 401, message: '未授权访问', data: null },
        { status: 401 }
      );
    }

    if (!hasPermission(user.id, 'content:read')) {
      return NextResponse.json(
        { success: false, code: 403, message: '权限不足', data: null },
        { status: 403 }
      );
    }

    // 获取查询参数
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');
    const keyword = searchParams.get('keyword') || '';
    const status = searchParams.get('status') || '';
    const categoryId = searchParams.get('categoryId') || '';
    const featured = searchParams.get('featured') || '';

    // 过滤数据
    let filteredArticles = mockArticles;

    if (keyword) {
      filteredArticles = filteredArticles.filter(article => 
        article.title.includes(keyword) ||
        article.summary.includes(keyword) ||
        article.tags.some(tag => tag.includes(keyword))
      );
    }

    if (status) {
      filteredArticles = filteredArticles.filter(article => article.status === status);
    }

    if (categoryId) {
      filteredArticles = filteredArticles.filter(article => article.categoryId === parseInt(categoryId));
    }

    if (featured) {
      filteredArticles = filteredArticles.filter(article => article.featured === (featured === 'true'));
    }

    // 排序（最新的在前）
    filteredArticles.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    // 分页
    const total = filteredArticles.length;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedArticles = filteredArticles.slice(startIndex, endIndex);

    return NextResponse.json({
      success: true,
      code: 200,
      message: '获取文章列表成功',
      data: {
        list: paginatedArticles,
        pagination: {
          current: page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
        categories: mockCategories,
      },
    });
  } catch (error) {
    console.error('获取文章列表错误:', error);
    return NextResponse.json(
      { success: false, code: 500, message: '服务器内部错误', data: null },
      { status: 500 }
    );
  }
}

// POST - 创建新文章
export async function POST(request: NextRequest) {
  try {
    const user = validateToken(request);
    if (!user) {
      return NextResponse.json(
        { success: false, code: 401, message: '未授权访问', data: null },
        { status: 401 }
      );
    }

    if (!hasPermission(user.id, 'content:create')) {
      return NextResponse.json(
        { success: false, code: 403, message: '权限不足', data: null },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { 
      title, 
      slug, 
      summary, 
      content, 
      coverImage, 
      categoryId, 
      tags = [], 
      status = 'draft',
      featured = false 
    } = body;

    // 验证必填字段
    if (!title || !summary || !content || !categoryId) {
      return NextResponse.json(
        { success: false, code: 400, message: '标题、摘要、内容和分类为必填项', data: null },
        { status: 400 }
      );
    }

    // 生成slug（如果没有提供）
    const articleSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    // 检查slug是否已存在
    const existingArticle = mockArticles.find(a => a.slug === articleSlug);
    if (existingArticle) {
      return NextResponse.json(
        { success: false, code: 400, message: 'URL别名已存在', data: null },
        { status: 400 }
      );
    }

    // 获取分类信息
    const category = mockCategories.find(c => c.id === categoryId);
    if (!category) {
      return NextResponse.json(
        { success: false, code: 400, message: '分类不存在', data: null },
        { status: 400 }
      );
    }

    // 创建新文章
    const newArticle: Article = {
      id: Math.max(...mockArticles.map(a => a.id)) + 1,
      title,
      slug: articleSlug,
      summary,
      content,
      coverImage,
      categoryId,
      categoryName: category.name,
      tags,
      status,
      featured,
      viewCount: 0,
      likeCount: 0,
      commentCount: 0,
      authorId: user.id,
      authorName: user.id === 1 ? '系统管理员' : user.id === 2 ? '管理员' : '编辑员',
      ...(status === 'published' && { publishedAt: new Date().toISOString() }),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockArticles.push(newArticle);

    return NextResponse.json({
      success: true,
      code: 200,
      message: '创建文章成功',
      data: newArticle,
    });
  } catch (error) {
    console.error('创建文章错误:', error);
    return NextResponse.json(
      { success: false, code: 500, message: '服务器内部错误', data: null },
      { status: 500 }
    );
  }
}

// OPTIONS - 处理CORS预检请求
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
