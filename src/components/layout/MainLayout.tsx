'use client';

import React, { useState } from 'react';
import { Layout, Menu, Button, Avatar, Dropdown, Space, Typography, Breadcrumb } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  DashboardOutlined,
  UserAddOutlined,
  FileTextOutlined,
  HomeOutlined,
  BugOutlined,
} from '@ant-design/icons';
import { useRouter, usePathname } from 'next/navigation';
import { useUserStore } from '@/store/useUserStore';
import { useAppStore } from '@/store/useAppStore';
import ThemeToggle from '@/components/theme/ThemeToggle';
import QuickThemeToggle from '@/components/theme/QuickThemeToggle';
import ResponsiveLayout from '@/components/layout/ResponsiveLayout';
import { useResponsive, useResponsiveConfig } from '@/hooks/useResponsive';
import ErrorBoundary from '@/components/error/ErrorBoundary';
import { useGlobalErrorNotification } from '@/hooks/useErrorHandler';
// import LanguageSwitcher from '@/components/i18n/LanguageSwitcher';
// import { useI18n } from '@/hooks/useI18n';
import type { MenuProps } from 'antd';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

interface MainLayoutProps {
  children: React.ReactNode;
}

// 菜单数据（使用国际化）
const getMenuItems = (nav: any) => [
  {
    key: '/',
    icon: <HomeOutlined />,
    label: '首页',
  },
  {
    key: '/dashboard',
    icon: <DashboardOutlined />,
    label: nav('dashboard'),
  },
  {
    key: '/users',
    icon: <UserOutlined />,
    label: nav('users'),
    children: [
      {
        key: '/users',
        label: nav('userList'),
      },
      {
        key: '/system/roles',
        label: nav('roleManagement'),
      },
    ],
  },
  {
    key: '/content',
    icon: <FileTextOutlined />,
    label: nav('content'),
    children: [
      {
        key: '/content/articles',
        label: nav('articles'),
      },
      {
        key: '/content/categories',
        label: nav('categories'),
      },
    ],
  },
  {
    key: '/examples',
    icon: <BugOutlined />,
    label: '示例页面',
    children: [
      {
        key: '/examples/table',
        label: '表格示例',
      },
      {
        key: '/examples/forms',
        label: '表单示例',
      },
      {
        key: '/examples/responsive',
        label: '响应式示例',
      },
      {
        key: '/examples/performance',
        label: '性能优化',
      },
      {
        key: '/examples/errors',
        label: '错误处理',
      },
    ],
  },
  {
    key: '/system',
    icon: <SettingOutlined />,
    label: nav('system'),
    children: [
      {
        key: '/system/settings',
        label: nav('settings'),
      },
      {
        key: '/system/logs',
        label: nav('logs'),
      },
    ],
  },
];

export default function MainLayout({ children }: MainLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { userInfo, logout } = useUserStore();
  const { sidebarCollapsed, toggleSidebar } = useAppStore();
  const { isMobile, isTablet, isSmallScreen } = useResponsive();
  const { layout, table, form, button } = useResponsiveConfig();

  // 启用全局错误通知
  useGlobalErrorNotification();

  // const { nav, common } = useI18n();
  const nav = (key: string) => key; // 临时替代
  const common = (key: string) => key; // 临时替代
  const [selectedKeys, setSelectedKeys] = useState([pathname]);

  // 用户下拉菜单
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '个人设置',
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: common('logout') || '退出登录',
      onClick: () => logout(),
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    setSelectedKeys([key]);
    router.push(key);
  };

  // 侧边栏内容
  const siderContent = (
    <>
      {/* Logo */}
      <div style={{
        height: layout.headerHeight,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderBottom: '1px solid #f0f0f0',
        padding: isMobile ? '0 8px' : '0 16px',
      }}>
        {sidebarCollapsed && !isMobile ? (
          <div style={{ fontSize: isMobile ? '20px' : '24px', fontWeight: 'bold', color: '#1890ff' }}>W</div>
        ) : (
          <div style={{
            fontSize: isMobile ? '16px' : '18px',
            fontWeight: 'bold',
            color: '#1890ff',
            textAlign: 'center',
          }}>
            WebSoft Admin
          </div>
        )}
      </div>

      {/* 菜单 */}
      <Menu
        mode="inline"
        selectedKeys={selectedKeys}
        items={getMenuItems(nav)}
        onClick={handleMenuClick}
        style={{
          border: 'none',
          fontSize: isMobile ? '14px' : '16px',
        }}
        inlineCollapsed={sidebarCollapsed && !isMobile}
      />
    </>
  );

  // 头部内容
  const headerContent = (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      {!isMobile && (
        <Button
          type="text"
          icon={sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={toggleSidebar}
          style={{
            fontSize: '16px',
            width: isTablet ? 32 : 40,
            height: isTablet ? 32 : 40,
          }}
        />
      )}

      {/* 面包屑 - 在小屏设备上隐藏 */}
      {!isSmallScreen && (
        <Breadcrumb style={{ marginLeft: '16px' }}>
          <Breadcrumb.Item>
            <HomeOutlined />
          </Breadcrumb.Item>
          <Breadcrumb.Item>首页</Breadcrumb.Item>
        </Breadcrumb>
      )}
    </div>
  );

  // 头部右侧内容
  const headerExtra = (
    <Space size={isMobile ? 'small' : 'middle'}>
      {/* <LanguageSwitcher /> */}
      <QuickThemeToggle size={isMobile ? 'small' : 'middle'} />
      {!isMobile && <ThemeToggle />}
      <Dropdown
        menu={{ items: userMenuItems }}
        placement="bottomRight"
        trigger={['click']}
      >
        <Space style={{ cursor: 'pointer' }} size="small">
          <Avatar
            size={isMobile ? 'small' : 'default'}
            icon={<UserOutlined />}
            src={userInfo?.avatar}
          />
          {!isMobile && (
            <Text>{userInfo?.nickname || userInfo?.username || '用户'}</Text>
          )}
        </Space>
      </Dropdown>
    </Space>
  );

  return (
    <ResponsiveLayout
      siderContent={siderContent}
      headerContent={headerContent}
      headerExtra={headerExtra}
      collapsed={sidebarCollapsed}
      onCollapse={toggleSidebar}
      style={{ minHeight: '100vh' }}
    >
      <div style={{
        background: '#fff',
        borderRadius: isMobile ? '4px' : '8px',
        padding: layout.contentPadding,
        minHeight: `calc(100vh - ${layout.headerHeight + (isMobile ? 24 : 48)}px)`,
      }}>
        <ErrorBoundary level="page" showDetails={process.env.NODE_ENV === 'development'}>
          {children}
        </ErrorBoundary>
      </div>
    </ResponsiveLayout>
  );
}
