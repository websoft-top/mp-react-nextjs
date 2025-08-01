'use client';

import React, { useState, useEffect } from 'react';
import {
  Space,
  Tag,
  Badge,
  Modal,
  Form,
  Tabs,
  Descriptions,
  message,
  Tooltip,
  Button,
  Image,
  Typography,
} from 'antd';
import {
  FileTextOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  StarOutlined,
  StarFilled,
  CalendarOutlined,
  UserOutlined,
  TagOutlined,
  FolderOutlined,
} from '@ant-design/icons';
import MainLayout from '@/components/layout/MainLayout';
import AuthGuard from '@/components/auth/AuthGuard';
import { DataTable, commonRowActions, commonFilters } from '@/components/table';
import { BaseForm, TextField, TextAreaField, SelectField, SwitchField } from '@/components/form';
import { useUserStore } from '@/store/useUserStore';
import { http } from '@/lib/request';
import type { ColumnsType } from 'antd/es/table';

const { TabPane } = Tabs;
const { Paragraph } = Typography;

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
  articleCount: number;
}

// 分页信息类型
interface PaginationInfo {
  current: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export default function ArticlesPage() {
  const { userInfo } = useUserStore();
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState<PaginationInfo>({
    current: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  });

  // 模态框状态
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'create' | 'edit' | 'view'>('create');
  const [currentArticle, setCurrentArticle] = useState<Article | null>(null);
  const [form] = Form.useForm();

  // 状态选项
  const statusOptions = [
    { label: '草稿', value: 'draft', color: 'default' },
    { label: '已发布', value: 'published', color: 'success' },
    { label: '已归档', value: 'archived', color: 'warning' },
  ];

  // 获取文章列表
  const fetchArticles = async (page = 1, pageSize = 10, filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        ...filters,
      });

      const response = await http.get(`/articles?${params}`);
      
      if (response.data.success) {
        setArticles(response.data.data.list);
        setPagination(response.data.data.pagination);
        if (response.data.data.categories) {
          setCategories(response.data.data.categories);
        }
      } else {
        message.error(response.data.message || '获取文章列表失败');
      }
    } catch (error) {
      console.error('获取文章列表错误:', error);
      message.error('获取文章列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 初始化加载
  useEffect(() => {
    fetchArticles();
  }, []);

  // 表格列定义
  const columns: ColumnsType<Article> = [
    {
      title: '文章信息',
      key: 'articleInfo',
      width: 300,
      render: (_, record) => (
        <Space align="start">
          {record.coverImage && (
            <Image
              width={60}
              height={40}
              src={record.coverImage}
              alt={record.title}
              style={{ borderRadius: '4px', objectFit: 'cover' }}
              fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
            />
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>{record.title}</span>
              {record.featured && (
                <StarFilled style={{ color: '#faad14' }} />
              )}
            </div>
            <Paragraph 
              ellipsis={{ rows: 2, expandable: false }} 
              style={{ margin: 0, color: '#666', fontSize: '12px' }}
            >
              {record.summary}
            </Paragraph>
            <div style={{ marginTop: '4px', display: 'flex', gap: '8px', fontSize: '12px', color: '#999' }}>
              <Space size={4}>
                <FolderOutlined />
                <span>{record.categoryName}</span>
              </Space>
              <Space size={4}>
                <UserOutlined />
                <span>{record.authorName}</span>
              </Space>
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: '标签',
      dataIndex: 'tags',
      key: 'tags',
      width: 150,
      render: (tags: string[]) => (
        <Space wrap>
          {tags.slice(0, 2).map(tag => (
            <Tag key={tag} size="small" icon={<TagOutlined />}>
              {tag}
            </Tag>
          ))}
          {tags.length > 2 && (
            <Tag size="small">+{tags.length - 2}</Tag>
          )}
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const statusOption = statusOptions.find(opt => opt.value === status);
        return (
          <Badge
            status={statusOption?.color as any}
            text={statusOption?.label || status}
          />
        );
      },
    },
    {
      title: '统计',
      key: 'stats',
      width: 120,
      render: (_, record) => (
        <div style={{ fontSize: '12px' }}>
          <div>浏览: {record.viewCount}</div>
          <div>点赞: {record.likeCount}</div>
          <div>评论: {record.commentCount}</div>
        </div>
      ),
    },
    {
      title: '发布时间',
      key: 'publishTime',
      width: 150,
      render: (_, record) => (
        <div style={{ fontSize: '12px' }}>
          {record.publishedAt ? (
            <div>
              <CalendarOutlined style={{ marginRight: '4px' }} />
              {new Date(record.publishedAt).toLocaleString()}
            </div>
          ) : (
            <span style={{ color: '#999' }}>未发布</span>
          )}
          <div style={{ color: '#999', marginTop: '2px' }}>
            更新: {new Date(record.updatedAt).toLocaleDateString()}
          </div>
        </div>
      ),
    },
  ];

  // 打开模态框
  const openModal = (type: typeof modalType, article?: Article) => {
    setModalType(type);
    setCurrentArticle(article || null);
    setModalVisible(true);

    if (type === 'edit' && article) {
      form.setFieldsValue({
        title: article.title,
        slug: article.slug,
        summary: article.summary,
        content: article.content,
        coverImage: article.coverImage,
        categoryId: article.categoryId,
        tags: article.tags,
        status: article.status,
        featured: article.featured,
      });
    } else if (type === 'create') {
      form.resetFields();
    }
  };

  // 关闭模态框
  const closeModal = () => {
    setModalVisible(false);
    setCurrentArticle(null);
    form.resetFields();
  };

  // 处理文章提交
  const handleArticleSubmit = async (values: any) => {
    try {
      setLoading(true);
      
      if (modalType === 'edit' && currentArticle) {
        const response = await http.put(`/articles/${currentArticle.id}`, values);
        if (response.data.success) {
          message.success('更新文章成功');
          closeModal();
          fetchArticles(pagination.current, pagination.pageSize);
        } else {
          message.error(response.data.message || '更新文章失败');
        }
      } else if (modalType === 'create') {
        const response = await http.post('/articles', values);
        if (response.data.success) {
          message.success('创建文章成功');
          closeModal();
          fetchArticles(pagination.current, pagination.pageSize);
        } else {
          message.error(response.data.message || '创建文章失败');
        }
      }
    } catch (error) {
      console.error('文章操作错误:', error);
      message.error('操作失败');
    } finally {
      setLoading(false);
    }
  };

  // 删除文章
  const handleDelete = async (article: Article) => {
    try {
      setLoading(true);
      const response = await http.delete(`/articles/${article.id}`);
      
      if (response.data.success) {
        message.success('删除文章成功');
        fetchArticles(pagination.current, pagination.pageSize);
      } else {
        message.error(response.data.message || '删除文章失败');
      }
    } catch (error) {
      console.error('删除文章错误:', error);
      message.error('删除文章失败');
    } finally {
      setLoading(false);
    }
  };

  // 切换推荐状态
  const toggleFeatured = async (article: Article) => {
    try {
      const response = await http.put(`/articles/${article.id}`, {
        featured: !article.featured,
      });
      
      if (response.data.success) {
        message.success(`${article.featured ? '取消' : '设为'}推荐成功`);
        fetchArticles(pagination.current, pagination.pageSize);
      } else {
        message.error(response.data.message || '操作失败');
      }
    } catch (error) {
      console.error('切换推荐状态错误:', error);
      message.error('操作失败');
    }
  };

  return (
    <AuthGuard requiredPermissions={['content:read']}>
      <MainLayout>
        <div style={{ padding: '0' }}>
          <DataTable<Article>
            title="文章管理"
            description="管理网站文章内容，包括创建、编辑、发布等操作"
            dataSource={articles}
            columns={columns}
            rowKey="id"
            loading={loading}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
            }}
            searchable={true}
            searchPlaceholder="搜索文章标题、摘要或标签"
            filters={[
              commonFilters.status(statusOptions),
              {
                key: 'categoryId',
                label: '分类',
                options: categories.map(cat => ({ label: cat.name, value: cat.id })),
              },
              {
                key: 'featured',
                label: '推荐',
                options: [
                  { label: '推荐', value: 'true' },
                  { label: '普通', value: 'false' },
                ],
              },
            ]}
            actions={{
              refresh: {
                onClick: () => fetchArticles(pagination.current, pagination.pageSize),
              },
              create: {
                text: '新增文章',
                onClick: () => openModal('create'),
              },
            }}
            rowActions={[
              {
                key: 'view',
                icon: <EyeOutlined />,
                tooltip: '查看详情',
                onClick: (record) => openModal('view', record),
              },
              {
                key: 'featured',
                icon: record => record.featured ? <StarFilled /> : <StarOutlined />,
                tooltip: record => record.featured ? '取消推荐' : '设为推荐',
                onClick: toggleFeatured,
              },
              commonRowActions.edit((record) => openModal('edit', record)),
              commonRowActions.delete(handleDelete, {
                visible: (record) => record.authorId === userInfo?.id || userInfo?.id === 1,
              }),
            ]}
            onSearch={(keyword) => fetchArticles(1, pagination.pageSize, { keyword })}
            onFilter={(key, value) => fetchArticles(1, pagination.pageSize, { [key]: value })}
            scroll={{ x: 1400 }}
          />

          {/* 文章表单模态框 */}
          <Modal
            title={
              modalType === 'create' ? '新增文章' :
              modalType === 'edit' ? '编辑文章' : '文章详情'
            }
            open={modalVisible}
            onCancel={closeModal}
            footer={null}
            width={800}
            destroyOnClose
          >
            {modalType === 'view' && currentArticle ? (
              <Descriptions column={1} bordered>
                <Descriptions.Item label="标题">{currentArticle.title}</Descriptions.Item>
                <Descriptions.Item label="URL别名">{currentArticle.slug}</Descriptions.Item>
                <Descriptions.Item label="摘要">{currentArticle.summary}</Descriptions.Item>
                <Descriptions.Item label="分类">{currentArticle.categoryName}</Descriptions.Item>
                <Descriptions.Item label="标签">
                  <Space wrap>
                    {currentArticle.tags.map(tag => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </Space>
                </Descriptions.Item>
                <Descriptions.Item label="状态">
                  <Badge
                    status={statusOptions.find(opt => opt.value === currentArticle.status)?.color as any}
                    text={statusOptions.find(opt => opt.value === currentArticle.status)?.label}
                  />
                </Descriptions.Item>
                <Descriptions.Item label="推荐">
                  {currentArticle.featured ? '是' : '否'}
                </Descriptions.Item>
                <Descriptions.Item label="统计信息">
                  浏览 {currentArticle.viewCount} | 点赞 {currentArticle.likeCount} | 评论 {currentArticle.commentCount}
                </Descriptions.Item>
                <Descriptions.Item label="作者">{currentArticle.authorName}</Descriptions.Item>
                <Descriptions.Item label="发布时间">
                  {currentArticle.publishedAt ? new Date(currentArticle.publishedAt).toLocaleString() : '未发布'}
                </Descriptions.Item>
                <Descriptions.Item label="创建时间">
                  {new Date(currentArticle.createdAt).toLocaleString()}
                </Descriptions.Item>
                <Descriptions.Item label="更新时间">
                  {new Date(currentArticle.updatedAt).toLocaleString()}
                </Descriptions.Item>
              </Descriptions>
            ) : (
              <BaseForm
                form={form}
                loading={loading}
                onFinish={handleArticleSubmit}
                onCancel={closeModal}
                submitText={modalType === 'create' ? '创建' : '更新'}
                sections={[
                  {
                    title: '基本信息',
                    children: (
                      <>
                        <TextField
                          label="文章标题"
                          name="title"
                          required
                          placeholder="请输入文章标题"
                        />
                        
                        <TextField
                          label="URL别名"
                          name="slug"
                          placeholder="请输入URL别名（留空自动生成）"
                          help="用于生成文章的访问链接"
                        />
                        
                        <TextAreaField
                          label="文章摘要"
                          name="summary"
                          required
                          placeholder="请输入文章摘要"
                          rows={3}
                          maxLength={200}
                          showCount
                        />
                        
                        <TextField
                          label="封面图片"
                          name="coverImage"
                          placeholder="请输入封面图片URL"
                        />
                      </>
                    ),
                  },
                  {
                    title: '内容设置',
                    children: (
                      <>
                        <TextAreaField
                          label="文章内容"
                          name="content"
                          required
                          placeholder="请输入文章内容（支持Markdown）"
                          rows={10}
                        />
                        
                        <SelectField
                          label="文章分类"
                          name="categoryId"
                          required
                          placeholder="请选择文章分类"
                          options={categories.map(cat => ({ label: cat.name, value: cat.id }))}
                        />
                        
                        <SelectField
                          label="文章标签"
                          name="tags"
                          placeholder="请选择或输入标签"
                          mode="tags"
                          options={[
                            { label: 'Next.js', value: 'Next.js' },
                            { label: 'React', value: 'React' },
                            { label: 'TypeScript', value: 'TypeScript' },
                            { label: 'JavaScript', value: 'JavaScript' },
                            { label: 'CSS', value: 'CSS' },
                            { label: 'HTML', value: 'HTML' },
                          ]}
                        />
                      </>
                    ),
                  },
                  {
                    title: '发布设置',
                    children: (
                      <>
                        <SelectField
                          label="发布状态"
                          name="status"
                          required
                          placeholder="请选择发布状态"
                          options={statusOptions}
                        />
                        
                        <SwitchField
                          label="推荐文章"
                          name="featured"
                          checkedChildren="推荐"
                          unCheckedChildren="普通"
                        />
                      </>
                    ),
                  },
                ]}
              />
            )}
          </Modal>
        </div>
      </MainLayout>
    </AuthGuard>
  );
}
