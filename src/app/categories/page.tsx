'use client';

import React, { useState, useEffect } from 'react';
import {
  Space,
  Tag,
  Badge,
  Modal,
  Form,
  Descriptions,
  message,
  Button,
  Tree,
} from 'antd';
import {
  FolderOutlined,
  FolderOpenOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import MainLayout from '@/components/layout/MainLayout';
import AuthGuard from '@/components/auth/AuthGuard';
import { DataTable, commonRowActions, commonFilters } from '@/components/table';
import { BaseForm, TextField, TextAreaField, SelectField, NumberField } from '@/components/form';
import { useUserStore } from '@/store/useUserStore';
import { http } from '@/lib/request';
import type { ColumnsType } from 'antd/es/table';

// 分类数据类型
interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  parentId?: number;
  parentName?: string;
  sort: number;
  articleCount: number;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
  children?: Category[];
}

export default function CategoriesPage() {
  const { userInfo } = useUserStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  // 模态框状态
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'create' | 'edit' | 'view'>('create');
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [form] = Form.useForm();

  // 状态选项
  const statusOptions = [
    { label: '启用', value: 'active', color: 'success' },
    { label: '禁用', value: 'inactive', color: 'warning' },
  ];

  // 获取分类列表
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await http.get('/categories');
      
      if (response.data.success) {
        setCategories(response.data.data.list);
      } else {
        message.error(response.data.message || '获取分类列表失败');
      }
    } catch (error) {
      console.error('获取分类列表错误:', error);
      message.error('获取分类列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 初始化加载
  useEffect(() => {
    fetchCategories();
  }, []);

  // 表格列定义
  const columns: ColumnsType<Category> = [
    {
      title: '分类信息',
      key: 'categoryInfo',
      width: 250,
      render: (_, record) => (
        <Space>
          {record.parentId ? (
            <FolderOutlined style={{ fontSize: '20px', color: '#1890ff' }} />
          ) : (
            <FolderOpenOutlined style={{ fontSize: '20px', color: '#52c41a' }} />
          )}
          <div>
            <div style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
              {record.parentId && <span style={{ color: '#999' }}>└─</span>}
              {record.name}
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>{record.slug}</div>
            {record.parentName && (
              <div style={{ fontSize: '12px', color: '#999' }}>
                父分类: {record.parentName}
              </div>
            )}
          </div>
        </Space>
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      width: 200,
      ellipsis: true,
    },
    {
      title: '排序',
      dataIndex: 'sort',
      key: 'sort',
      width: 80,
      render: (sort: number) => (
        <Tag color="blue">{sort}</Tag>
      ),
    },
    {
      title: '文章数量',
      dataIndex: 'articleCount',
      key: 'articleCount',
      width: 100,
      render: (count: number) => (
        <Tag color={count > 0 ? 'green' : 'default'}>{count}</Tag>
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
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      render: (time: string) => new Date(time).toLocaleString(),
    },
  ];

  // 打开模态框
  const openModal = (type: typeof modalType, category?: Category) => {
    setModalType(type);
    setCurrentCategory(category || null);
    setModalVisible(true);

    if (type === 'edit' && category) {
      form.setFieldsValue({
        name: category.name,
        slug: category.slug,
        description: category.description,
        parentId: category.parentId,
        sort: category.sort,
        status: category.status,
      });
    } else if (type === 'create') {
      form.resetFields();
    }
  };

  // 关闭模态框
  const closeModal = () => {
    setModalVisible(false);
    setCurrentCategory(null);
    form.resetFields();
  };

  // 处理分类提交
  const handleCategorySubmit = async (values: any) => {
    try {
      setLoading(true);
      
      if (modalType === 'edit' && currentCategory) {
        const response = await http.put(`/categories/${currentCategory.id}`, values);
        if (response.data.success) {
          message.success('更新分类成功');
          closeModal();
          fetchCategories();
        } else {
          message.error(response.data.message || '更新分类失败');
        }
      } else if (modalType === 'create') {
        const response = await http.post('/categories', values);
        if (response.data.success) {
          message.success('创建分类成功');
          closeModal();
          fetchCategories();
        } else {
          message.error(response.data.message || '创建分类失败');
        }
      }
    } catch (error) {
      console.error('分类操作错误:', error);
      message.error('操作失败');
    } finally {
      setLoading(false);
    }
  };

  // 删除分类
  const handleDelete = async (category: Category) => {
    if (category.articleCount > 0) {
      message.error('该分类下还有文章，不能删除');
      return;
    }

    try {
      setLoading(true);
      const response = await http.delete(`/categories/${category.id}`);
      
      if (response.data.success) {
        message.success('删除分类成功');
        fetchCategories();
      } else {
        message.error(response.data.message || '删除分类失败');
      }
    } catch (error) {
      console.error('删除分类错误:', error);
      message.error('删除分类失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取父分类选项（排除自己和子分类）
  const getParentOptions = () => {
    return categories
      .filter(cat => !cat.parentId && (!currentCategory || cat.id !== currentCategory.id))
      .map(cat => ({ label: cat.name, value: cat.id }));
  };

  return (
    <AuthGuard requiredPermissions={['content:read']}>
      <MainLayout>
        <div style={{ padding: '0' }}>
          <DataTable<Category>
            title="分类管理"
            description="管理文章分类，支持层级结构和排序"
            dataSource={categories}
            columns={columns}
            rowKey="id"
            loading={loading}
            pagination={false}
            searchable={false}
            filters={[
              commonFilters.status(statusOptions),
            ]}
            actions={{
              refresh: {
                onClick: fetchCategories,
              },
              create: {
                text: '新增分类',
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
              commonRowActions.edit((record) => openModal('edit', record)),
              commonRowActions.delete(handleDelete, {
                visible: (record) => record.articleCount === 0,
              }),
            ]}
            onFilter={(key, value) => {
              // 这里可以实现客户端过滤
              console.log('Filter:', key, value);
            }}
            scroll={{ x: 1000 }}
          />

          {/* 分类表单模态框 */}
          <Modal
            title={
              modalType === 'create' ? '新增分类' :
              modalType === 'edit' ? '编辑分类' : '分类详情'
            }
            open={modalVisible}
            onCancel={closeModal}
            footer={null}
            width={600}
            destroyOnClose
          >
            {modalType === 'view' && currentCategory ? (
              <Descriptions column={1} bordered>
                <Descriptions.Item label="分类名称">{currentCategory.name}</Descriptions.Item>
                <Descriptions.Item label="分类别名">{currentCategory.slug}</Descriptions.Item>
                <Descriptions.Item label="分类描述">{currentCategory.description}</Descriptions.Item>
                <Descriptions.Item label="父分类">
                  {currentCategory.parentName || '无（顶级分类）'}
                </Descriptions.Item>
                <Descriptions.Item label="排序">{currentCategory.sort}</Descriptions.Item>
                <Descriptions.Item label="文章数量">
                  <Tag color={currentCategory.articleCount > 0 ? 'green' : 'default'}>
                    {currentCategory.articleCount}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="状态">
                  <Badge
                    status={currentCategory.status === 'active' ? 'success' : 'warning'}
                    text={currentCategory.status === 'active' ? '启用' : '禁用'}
                  />
                </Descriptions.Item>
                <Descriptions.Item label="创建时间">
                  {new Date(currentCategory.createdAt).toLocaleString()}
                </Descriptions.Item>
                <Descriptions.Item label="更新时间">
                  {new Date(currentCategory.updatedAt).toLocaleString()}
                </Descriptions.Item>
              </Descriptions>
            ) : (
              <BaseForm
                form={form}
                loading={loading}
                onFinish={handleCategorySubmit}
                onCancel={closeModal}
                submitText={modalType === 'create' ? '创建' : '更新'}
              >
                <TextField
                  label="分类名称"
                  name="name"
                  required
                  placeholder="请输入分类名称"
                />
                
                <TextField
                  label="分类别名"
                  name="slug"
                  required
                  placeholder="请输入分类别名"
                  help="用于生成分类的访问链接，只能包含字母、数字和连字符"
                />
                
                <TextAreaField
                  label="分类描述"
                  name="description"
                  placeholder="请输入分类描述"
                  rows={3}
                />
                
                <SelectField
                  label="父分类"
                  name="parentId"
                  placeholder="请选择父分类（留空为顶级分类）"
                  options={getParentOptions()}
                  allowClear
                />
                
                <NumberField
                  label="排序"
                  name="sort"
                  placeholder="请输入排序值"
                  min={0}
                  help="数值越小排序越靠前"
                />
                
                <SelectField
                  label="状态"
                  name="status"
                  required
                  placeholder="请选择状态"
                  options={statusOptions}
                />
              </BaseForm>
            )}
          </Modal>
        </div>
      </MainLayout>
    </AuthGuard>
  );
}
