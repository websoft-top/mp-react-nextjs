'use client';

import React, { useState, useEffect } from 'react';
import {
  Space,
  Tag,
  Modal,
  message,
  Upload,
  Button,
  Image,
  Typography,
  Progress,
  Card,
  Tabs,
  Tooltip,
  Popconfirm,
} from 'antd';
import {
  FileOutlined,
  FileImageOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  UploadOutlined,
  InboxOutlined,
  EyeOutlined,
  DownloadOutlined,
  DeleteOutlined,
  CopyOutlined,
  FolderOutlined,
} from '@ant-design/icons';
import MainLayout from '@/components/layout/MainLayout';
import AuthGuard from '@/components/auth/AuthGuard';
import { DataTable, commonRowActions } from '@/components/table';
import { useUserStore } from '@/store/useUserStore';
import { http } from '@/lib/request';
import type { ColumnsType } from 'antd/es/table';
import type { UploadProps } from 'antd';

const { TabPane } = Tabs;
const { Paragraph } = Typography;
const { Dragger } = Upload;

// 文件数据类型
interface FileInfo {
  id: string;
  name: string;
  fileName: string;
  size: number;
  type: string;
  category: string;
  url: string;
  path: string;
  uploadedBy: number;
  uploadedAt: string;
}

// 上传配置类型
interface UploadConfig {
  maxFileSize: number;
  maxFileSizeMB: number;
  allowedTypes: string[];
  allowedExtensions: string[];
}

export default function FilesPage() {
  const { userInfo } = useUserStore();
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadConfig, setUploadConfig] = useState<UploadConfig | null>(null);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [currentFile, setCurrentFile] = useState<FileInfo | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [activeCategory, setActiveCategory] = useState('all');

  // 文件类型图标映射
  const getFileIcon = (type: string, size = 24) => {
    const iconStyle = { fontSize: size, color: '#1890ff' };

    if (type.startsWith('image/')) {
      return <FileImageOutlined style={{ ...iconStyle, color: '#52c41a' }} />;
    } else if (type.includes('pdf')) {
      return <FilePdfOutlined style={{ ...iconStyle, color: '#ff4d4f' }} />;
    } else if (type.includes('word')) {
      return <FileWordOutlined style={{ ...iconStyle, color: '#1890ff' }} />;
    } else if (type.includes('excel')) {
      return <FileExcelOutlined style={{ ...iconStyle, color: '#52c41a' }} />;
    } else {
      return <FileOutlined style={iconStyle} />;
    }
  };

  // 格式化文件大小
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 获取上传配置
  const fetchUploadConfig = async () => {
    try {
      const response = await http.get('/upload');
      if (response.data.success) {
        setUploadConfig(response.data.data);
      }
    } catch (error) {
      console.error('获取上传配置错误:', error);
    }
  };

  // 获取文件列表（模拟数据）
  const fetchFiles = async () => {
    try {
      setLoading(true);

      // 模拟文件数据
      const mockFiles: FileInfo[] = [
        {
          id: '1',
          name: 'project-screenshot.png',
          fileName: '1640995200000_abc123.png',
          size: 1024 * 500, // 500KB
          type: 'image/png',
          category: 'images',
          url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
          path: 'images/2024-01',
          uploadedBy: 1,
          uploadedAt: '2024-01-25T10:30:00Z',
        },
        {
          id: '2',
          name: 'user-manual.pdf',
          fileName: '1640995300000_def456.pdf',
          size: 1024 * 1024 * 2, // 2MB
          type: 'application/pdf',
          category: 'documents',
          url: '/uploads/documents/2024-01/1640995300000_def456.pdf',
          path: 'documents/2024-01',
          uploadedBy: 2,
          uploadedAt: '2024-01-24T15:20:00Z',
        },
        {
          id: '3',
          name: 'data-report.xlsx',
          fileName: '1640995400000_ghi789.xlsx',
          size: 1024 * 800, // 800KB
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          category: 'documents',
          url: '/uploads/documents/2024-01/1640995400000_ghi789.xlsx',
          path: 'documents/2024-01',
          uploadedBy: 1,
          uploadedAt: '2024-01-23T09:15:00Z',
        },
        {
          id: '4',
          name: 'avatar.jpg',
          fileName: '1640995500000_jkl012.jpg',
          size: 1024 * 300, // 300KB
          type: 'image/jpeg',
          category: 'images',
          url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
          path: 'images/2024-01',
          uploadedBy: 3,
          uploadedAt: '2024-01-22T14:45:00Z',
        },
      ];

      setFiles(mockFiles);
    } catch (error) {
      console.error('获取文件列表错误:', error);
      message.error('获取文件列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 初始化加载
  useEffect(() => {
    fetchUploadConfig();
    fetchFiles();
  }, []);

  // 过滤文件
  const filteredFiles = files.filter(file => {
    if (activeCategory === 'all') return true;
    return file.category === activeCategory;
  });

  // 表格列定义
  const columns: ColumnsType<FileInfo> = [
    {
      title: '文件信息',
      key: 'fileInfo',
      width: 300,
      render: (_, record) => (
        <Space align="start">
          {getFileIcon(record.type, 32)}
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
              {record.name}
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>
              {formatFileSize(record.size)} • {record.type}
            </div>
            <div style={{ fontSize: '12px', color: '#999' }}>
              {record.fileName}
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
      render: (category: string) => {
        const categoryMap: Record<string, { label: string; color: string }> = {
          images: { label: '图片', color: 'green' },
          documents: { label: '文档', color: 'blue' },
          others: { label: '其他', color: 'default' },
        };
        const config = categoryMap[category] || categoryMap.others;
        return <Tag color={config.color}>{config.label}</Tag>;
      },
    },
    {
      title: '上传时间',
      dataIndex: 'uploadedAt',
      key: 'uploadedAt',
      width: 150,
      render: (time: string) => new Date(time).toLocaleString(),
    },
    {
      title: '上传者',
      dataIndex: 'uploadedBy',
      key: 'uploadedBy',
      width: 100,
      render: (userId: number) => {
        const userMap: Record<number, string> = {
          1: '系统管理员',
          2: '管理员',
          3: '编辑员',
        };
        return userMap[userId] || `用户${userId}`;
      },
    },
  ];

  // 上传属性配置
  const uploadProps: UploadProps = {
    name: 'file',
    action: '/api/upload',
    headers: {
      authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`,
    },
    beforeUpload: (file) => {
      if (!uploadConfig) return false;

      const isValidType = uploadConfig.allowedTypes.includes(file.type);
      if (!isValidType) {
        message.error('不支持的文件类型');
        return false;
      }

      const isValidSize = file.size <= uploadConfig.maxFileSize;
      if (!isValidSize) {
        message.error(`文件大小不能超过${uploadConfig.maxFileSizeMB}MB`);
        return false;
      }

      return true;
    },
    onChange: (info) => {
      if (info.file.status === 'uploading') {
        setUploadProgress(info.file.percent || 0);
      } else if (info.file.status === 'done') {
        message.success('文件上传成功');
        setUploadProgress(0);
        setUploadModalVisible(false);
        fetchFiles(); // 重新获取文件列表
      } else if (info.file.status === 'error') {
        message.error('文件上传失败');
        setUploadProgress(0);
      }
    },
    showUploadList: false,
  };

  // 预览文件
  const handlePreview = (file: FileInfo) => {
    setCurrentFile(file);
    setPreviewModalVisible(true);
  };

  // 下载文件
  const handleDownload = (file: FileInfo) => {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    link.click();
  };

  // 复制链接
  const handleCopyUrl = (file: FileInfo) => {
    navigator.clipboard.writeText(file.url).then(() => {
      message.success('链接已复制到剪贴板');
    });
  };

  // 删除文件
  const handleDelete = async (file: FileInfo) => {
    try {
      // 这里应该调用删除API
      message.success('文件删除成功');
      fetchFiles();
    } catch (error) {
      message.error('文件删除失败');
    }
  };

  // 获取分类统计
  const getCategoryStats = () => {
    const stats = files.reduce((acc, file) => {
      acc[file.category] = (acc[file.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      all: files.length,
      images: stats.images || 0,
      documents: stats.documents || 0,
      others: stats.others || 0,
    };
  };

  const categoryStats = getCategoryStats();

  return (
    <AuthGuard>
      <MainLayout>
        <div style={{ padding: '0' }}>
          <Card>
            <Tabs
              activeKey={activeCategory}
              onChange={setActiveCategory}
              tabBarExtraContent={
                <Button
                  type="primary"
                  icon={<UploadOutlined />}
                  onClick={() => setUploadModalVisible(true)}
                >
                  上传文件
                </Button>
              }
            >
              <TabPane
                tab={
                  <span>
                    <FolderOutlined />
                    全部文件 ({categoryStats.all})
                  </span>
                }
                key="all"
              />
              <TabPane
                tab={
                  <span>
                    <FileImageOutlined />
                    图片 ({categoryStats.images})
                  </span>
                }
                key="images"
              />
              <TabPane
                tab={
                  <span>
                    <FileOutlined />
                    文档 ({categoryStats.documents})
                  </span>
                }
                key="documents"
              />
              <TabPane
                tab={
                  <span>
                    <FileOutlined />
                    其他 ({categoryStats.others})
                  </span>
                }
                key="others"
              />
            </Tabs>

            <DataTable<FileInfo>
              dataSource={filteredFiles}
              columns={columns}
              rowKey="id"
              loading={loading}
              pagination={{
                pageSize: 20,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `共 ${total} 个文件`,
              }}
              searchable={true}
              searchPlaceholder="搜索文件名"
              actions={{
                refresh: {
                  onClick: fetchFiles,
                },
              }}
              rowActions={[
                {
                  key: 'preview',
                  icon: <EyeOutlined />,
                  tooltip: '预览',
                  onClick: handlePreview,
                  visible: (record) => record.type.startsWith('image/'),
                },
                {
                  key: 'download',
                  icon: <DownloadOutlined />,
                  tooltip: '下载',
                  onClick: handleDownload,
                },
                {
                  key: 'copy',
                  icon: <CopyOutlined />,
                  tooltip: '复制链接',
                  onClick: handleCopyUrl,
                },
                {
                  key: 'delete',
                  icon: <DeleteOutlined />,
                  tooltip: '删除',
                  danger: true,
                  onClick: handleDelete,
                  confirm: {
                    title: '确认删除',
                    description: '删除后无法恢复，确定要删除这个文件吗？',
                  },
                },
              ]}
              onSearch={(keyword) => {
                // 客户端搜索
                const filtered = files.filter(file =>
                  file.name.toLowerCase().includes(keyword.toLowerCase())
                );
                setFiles(filtered);
              }}
              scroll={{ x: 800 }}
            />
          </Card>

          {/* 上传模态框 */}
          <Modal
            title="上传文件"
            open={uploadModalVisible}
            onCancel={() => setUploadModalVisible(false)}
            footer={null}
            width={600}
          >
            <div style={{ padding: '20px 0' }}>
              <Dragger {...uploadProps} style={{ marginBottom: '20px' }}>
                <p className="ant-upload-drag-icon">
                  <InboxOutlined />
                </p>
                <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
                <p className="ant-upload-hint">
                  {uploadConfig && (
                    <>
                      支持单个文件上传，最大 {uploadConfig.maxFileSizeMB}MB<br />
                      支持格式：{uploadConfig.allowedExtensions.join(', ')}
                    </>
                  )}
                </p>
              </Dragger>

              {uploadProgress > 0 && (
                <Progress percent={uploadProgress} status="active" />
              )}
            </div>
          </Modal>

          {/* 预览模态框 */}
          <Modal
            title="文件预览"
            open={previewModalVisible}
            onCancel={() => setPreviewModalVisible(false)}
            footer={null}
            width={800}
          >
            {currentFile && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ marginBottom: '16px' }}>
                  <h4>{currentFile.name}</h4>
                  <p style={{ color: '#666' }}>
                    {formatFileSize(currentFile.size)} •
                    上传于 {new Date(currentFile.uploadedAt).toLocaleString()}
                  </p>
                </div>

                {currentFile.type.startsWith('image/') ? (
                  <Image
                    src={currentFile.url}
                    alt={currentFile.name}
                    style={{ maxWidth: '100%', maxHeight: '500px' }}
                  />
                ) : (
                  <div style={{ padding: '40px', textAlign: 'center' }}>
                    {getFileIcon(currentFile.type, 64)}
                    <p style={{ marginTop: '16px', color: '#666' }}>
                      此文件类型不支持预览
                    </p>
                    <Button
                      type="primary"
                      icon={<DownloadOutlined />}
                      onClick={() => handleDownload(currentFile)}
                    >
                      下载文件
                    </Button>
                  </div>
                )}
              </div>
            )}
          </Modal>
        </div>
      </MainLayout>
    </AuthGuard>
  );
}
