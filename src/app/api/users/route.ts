import { NextRequest, NextResponse } from 'next/server';

// 用户数据类型
interface User {
  id: number;
  username: string;
  nickname: string;
  email: string;
  phone?: string;
  avatar?: string;
  status: 'active' | 'inactive' | 'banned';
  roles: string[];
  createdAt: string;
  updatedAt: string;
  lastLoginTime?: string;
}

// 模拟用户数据
const mockUsers: User[] = [
  {
    id: 1,
    username: 'admin',
    nickname: '系统管理员',
    email: 'admin@websoft.com',
    phone: '13800138000',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    status: 'active',
    roles: ['admin', 'super_admin'],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    lastLoginTime: '2024-01-31T08:45:00Z',
  },
  {
    id: 2,
    username: 'user',
    nickname: '普通用户',
    email: 'user@websoft.com',
    phone: '13800138001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user',
    status: 'active',
    roles: ['user'],
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-20T14:20:00Z',
    lastLoginTime: '2024-01-30T16:30:00Z',
  },
  {
    id: 3,
    username: 'editor',
    nickname: '内容编辑',
    email: 'editor@websoft.com',
    phone: '13800138002',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=editor',
    status: 'active',
    roles: ['editor', 'user'],
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-25T09:15:00Z',
    lastLoginTime: '2024-01-29T11:20:00Z',
  },
  {
    id: 4,
    username: 'manager',
    nickname: '部门经理',
    email: 'manager@websoft.com',
    phone: '13800138003',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=manager',
    status: 'active',
    roles: ['manager', 'user'],
    createdAt: '2024-01-04T00:00:00Z',
    updatedAt: '2024-01-28T16:45:00Z',
    lastLoginTime: '2024-01-31T09:10:00Z',
  },
  {
    id: 5,
    username: 'guest',
    nickname: '访客用户',
    email: 'guest@websoft.com',
    phone: '13800138004',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=guest',
    status: 'inactive',
    roles: ['guest'],
    createdAt: '2024-01-05T00:00:00Z',
    updatedAt: '2024-01-10T12:00:00Z',
    lastLoginTime: '2024-01-15T14:30:00Z',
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
    // 简单的token验证（实际项目中应该使用JWT验证）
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
  // 管理员拥有所有权限
  if (userId === 1) return true;
  
  // 其他用户的权限检查
  const userPermissions: Record<number, string[]> = {
    2: ['users:read'], // 普通用户只能查看
    3: ['users:read', 'users:write'], // 编辑员可以读写
    4: ['users:read', 'users:write', 'users:delete'], // 经理可以删除
  };
  
  return userPermissions[userId]?.includes(permission) || false;
}

// GET - 获取用户列表
export async function GET(request: NextRequest) {
  try {
    const user = validateToken(request);
    if (!user) {
      return NextResponse.json(
        { success: false, code: 401, message: '未授权访问', data: null },
        { status: 401 }
      );
    }

    if (!hasPermission(user.id, 'users:read')) {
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
    const role = searchParams.get('role') || '';

    // 过滤数据
    let filteredUsers = mockUsers;

    if (keyword) {
      filteredUsers = filteredUsers.filter(user => 
        user.username.includes(keyword) ||
        user.nickname.includes(keyword) ||
        user.email.includes(keyword)
      );
    }

    if (status) {
      filteredUsers = filteredUsers.filter(user => user.status === status);
    }

    if (role) {
      filteredUsers = filteredUsers.filter(user => user.roles.includes(role));
    }

    // 分页
    const total = filteredUsers.length;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

    return NextResponse.json({
      success: true,
      code: 200,
      message: '获取用户列表成功',
      data: {
        list: paginatedUsers,
        pagination: {
          current: page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      },
    });
  } catch (error) {
    console.error('获取用户列表错误:', error);
    return NextResponse.json(
      { success: false, code: 500, message: '服务器内部错误', data: null },
      { status: 500 }
    );
  }
}

// POST - 创建新用户
export async function POST(request: NextRequest) {
  try {
    const user = validateToken(request);
    if (!user) {
      return NextResponse.json(
        { success: false, code: 401, message: '未授权访问', data: null },
        { status: 401 }
      );
    }

    if (!hasPermission(user.id, 'users:write')) {
      return NextResponse.json(
        { success: false, code: 403, message: '权限不足', data: null },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { username, nickname, email, phone, roles, status = 'active' } = body;

    // 验证必填字段
    if (!username || !nickname || !email) {
      return NextResponse.json(
        { success: false, code: 400, message: '用户名、昵称和邮箱为必填项', data: null },
        { status: 400 }
      );
    }

    // 检查用户名是否已存在
    const existingUser = mockUsers.find(u => u.username === username);
    if (existingUser) {
      return NextResponse.json(
        { success: false, code: 400, message: '用户名已存在', data: null },
        { status: 400 }
      );
    }

    // 创建新用户
    const newUser: User = {
      id: Math.max(...mockUsers.map(u => u.id)) + 1,
      username,
      nickname,
      email,
      phone,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
      status,
      roles: roles || ['user'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockUsers.push(newUser);

    return NextResponse.json({
      success: true,
      code: 200,
      message: '创建用户成功',
      data: newUser,
    });
  } catch (error) {
    console.error('创建用户错误:', error);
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
