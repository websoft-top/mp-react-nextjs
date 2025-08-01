import { NextRequest, NextResponse } from 'next/server';

// 模拟用户数据
const mockUsers = [
  {
    id: 1,
    username: 'admin',
    nickname: '超级管理员',
    avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=admin',
    email: 'admin@example.com',
    phone: '13800138000',
    roles: ['admin'],
    permissions: ['*'],
    lastLoginTime: new Date().toISOString(),
  },
  {
    id: 2,
    username: 'user',
    nickname: '普通用户',
    avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=user',
    email: 'user@example.com',
    phone: '13800138001',
    roles: ['user'],
    permissions: ['read'],
    lastLoginTime: new Date().toISOString(),
  },
];

export async function GET(request: NextRequest) {
  try {
    // 获取Authorization头
    const authorization = request.headers.get('authorization');
    
    if (!authorization || !authorization.startsWith('Bearer ')) {
      return NextResponse.json(
        { 
          code: 401, 
          message: '未授权访问', 
          success: false 
        },
        { status: 401 }
      );
    }

    const token = authorization.replace('Bearer ', '');
    
    // 简单的token验证（实际项目中应该验证JWT）
    if (!token.startsWith('mock-token-')) {
      return NextResponse.json(
        { 
          code: 401, 
          message: 'Token无效', 
          success: false 
        },
        { status: 401 }
      );
    }

    // 从token中提取用户ID（简化处理）
    const userId = parseInt(token.split('-')[2]);
    const user = mockUsers.find(u => u.id === userId);

    if (!user) {
      return NextResponse.json(
        { 
          code: 404, 
          message: '用户不存在', 
          success: false 
        },
        { status: 404 }
      );
    }

    // 模拟延迟
    await new Promise(resolve => setTimeout(resolve, 200));

    return NextResponse.json({
      code: 200,
      message: '获取用户信息成功',
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Get userinfo error:', error);
    return NextResponse.json(
      { 
        code: 500, 
        message: '服务器内部错误', 
        success: false 
      },
      { status: 500 }
    );
  }
}
