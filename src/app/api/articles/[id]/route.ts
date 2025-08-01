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

// 模拟文章数据（实际项目中应该从数据库获取）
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
  // 其他文章数据...
];

// 分类数据
const mockCategories = [
  { id: 1, name: '技术分享', slug: 'tech', description: '技术相关文章' },
  { id: 2, name: '产品动态', slug: 'product', description: '产品更新和动态' },
  { id: 3, name: '行业资讯', slug: 'industry', description: '行业新闻和资讯' },
  { id: 4, name: '公司新闻', slug: 'company', description: '公司相关新闻' },
  { id: 5, name: '用户故事', slug: 'stories', description: '用户使用案例' },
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
    2: ['content:read', 'content:create', 'content:update', 'content:delete'],
    3: ['content:read', 'content:create', 'content:update'],
    4: ['content:read'],
  };
  
  return userPermissions[userId]?.includes(permission) || false;
}

// GET - 获取单个文章信息
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const articleId = parseInt(params.id);
    const article = mockArticles.find(a => a.id === articleId);

    if (!article) {
      return NextResponse.json(
        { success: false, code: 404, message: '文章不存在', data: null },
        { status: 404 }
      );
    }

    // 增加浏览量（实际项目中可能需要防刷机制）
    article.viewCount += 1;

    return NextResponse.json({
      success: true,
      code: 200,
      message: '获取文章信息成功',
      data: article,
    });
  } catch (error) {
    console.error('获取文章信息错误:', error);
    return NextResponse.json(
      { success: false, code: 500, message: '服务器内部错误', data: null },
      { status: 500 }
    );
  }
}

// PUT - 更新文章信息
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = validateToken(request);
    if (!user) {
      return NextResponse.json(
        { success: false, code: 401, message: '未授权访问', data: null },
        { status: 401 }
      );
    }

    if (!hasPermission(user.id, 'content:update')) {
      return NextResponse.json(
        { success: false, code: 403, message: '权限不足', data: null },
        { status: 403 }
      );
    }

    const articleId = parseInt(params.id);
    const articleIndex = mockArticles.findIndex(a => a.id === articleId);

    if (articleIndex === -1) {
      return NextResponse.json(
        { success: false, code: 404, message: '文章不存在', data: null },
        { status: 404 }
      );
    }

    const article = mockArticles[articleIndex];

    // 检查是否有权限编辑该文章（作者或管理员）
    if (article.authorId !== user.id && user.id !== 1 && user.id !== 2) {
      return NextResponse.json(
        { success: false, code: 403, message: '只能编辑自己的文章', data: null },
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
      tags, 
      status,
      featured 
    } = body;

    // 如果修改了slug，检查是否重复
    if (slug && slug !== article.slug) {
      const existingArticle = mockArticles.find(a => a.slug === slug && a.id !== articleId);
      if (existingArticle) {
        return NextResponse.json(
          { success: false, code: 400, message: 'URL别名已存在', data: null },
          { status: 400 }
        );
      }
    }

    // 获取分类信息
    let categoryName = article.categoryName;
    if (categoryId && categoryId !== article.categoryId) {
      const category = mockCategories.find(c => c.id === categoryId);
      if (!category) {
        return NextResponse.json(
          { success: false, code: 400, message: '分类不存在', data: null },
          { status: 400 }
        );
      }
      categoryName = category.name;
    }

    // 更新文章信息
    const updatedArticle = {
      ...article,
      ...(title && { title }),
      ...(slug && { slug }),
      ...(summary && { summary }),
      ...(content && { content }),
      ...(coverImage !== undefined && { coverImage }),
      ...(categoryId && { categoryId, categoryName }),
      ...(tags && { tags }),
      ...(status && { status }),
      ...(featured !== undefined && { featured }),
      updatedAt: new Date().toISOString(),
    };

    // 如果状态改为已发布且之前没有发布时间，设置发布时间
    if (status === 'published' && !article.publishedAt) {
      updatedArticle.publishedAt = new Date().toISOString();
    }

    mockArticles[articleIndex] = updatedArticle;

    return NextResponse.json({
      success: true,
      code: 200,
      message: '更新文章成功',
      data: updatedArticle,
    });
  } catch (error) {
    console.error('更新文章错误:', error);
    return NextResponse.json(
      { success: false, code: 500, message: '服务器内部错误', data: null },
      { status: 500 }
    );
  }
}

// DELETE - 删除文章
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = validateToken(request);
    if (!user) {
      return NextResponse.json(
        { success: false, code: 401, message: '未授权访问', data: null },
        { status: 401 }
      );
    }

    if (!hasPermission(user.id, 'content:delete')) {
      return NextResponse.json(
        { success: false, code: 403, message: '权限不足', data: null },
        { status: 403 }
      );
    }

    const articleId = parseInt(params.id);
    const articleIndex = mockArticles.findIndex(a => a.id === articleId);

    if (articleIndex === -1) {
      return NextResponse.json(
        { success: false, code: 404, message: '文章不存在', data: null },
        { status: 404 }
      );
    }

    const article = mockArticles[articleIndex];

    // 检查是否有权限删除该文章（作者或管理员）
    if (article.authorId !== user.id && user.id !== 1 && user.id !== 2) {
      return NextResponse.json(
        { success: false, code: 403, message: '只能删除自己的文章', data: null },
        { status: 403 }
      );
    }

    const deletedArticle = mockArticles.splice(articleIndex, 1)[0];

    return NextResponse.json({
      success: true,
      code: 200,
      message: '删除文章成功',
      data: deletedArticle,
    });
  } catch (error) {
    console.error('删除文章错误:', error);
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
      'Access-Control-Allow-Methods': 'GET, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
