'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Progress,
  Statistic,
  Button,
  Space,
  Table,
  Tag,
  Alert,
  Divider,
} from 'antd';
import {
  ThunderboltOutlined,
  ClockCircleOutlined,
  DatabaseOutlined,
  HddOutlined,
  ReloadOutlined,
  RocketOutlined,
} from '@ant-design/icons';
import MainLayout from '@/components/layout/MainLayout';
import AuthGuard from '@/components/auth/AuthGuard';
import { ResponsiveContainer } from '@/components/layout/ResponsiveLayout';
import { LazyImage, VirtualScroll } from '@/components/lazy/LazyComponents';
import {
  usePerformanceMonitor,
  useDebounce,
  useThrottle,
  useCache,
  useVirtualScroll,
  useLazyLoad,
  useAsyncData,
} from '@/hooks/usePerformance';
import { performanceMonitor, cacheManager } from '@/utils/performance';

const { Title, Text, Paragraph } = Typography;

export default function PerformancePage() {
  const { metrics, memoryUsage, measureFunction } = usePerformanceMonitor();
  const [testValue, setTestValue] = useState('');
  const [cacheTestKey] = useState('performance-test');

  // 防抖和节流测试
  const debouncedValue = useDebounce(testValue, 500);
  const throttledValue = useThrottle(testValue, 1000);

  // 缓存测试
  const [cachedData, setCachedData, clearCachedData] = useCache(cacheTestKey, 'Initial Value');

  // 懒加载测试
  const { ref: lazyRef, isIntersecting, isLoaded } = useLazyLoad();

  // 异步数据测试
  const { data: asyncData, loading: asyncLoading, execute: executeAsync } = useAsyncData(
    async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { message: '异步数据加载成功', timestamp: Date.now() };
    },
    [],
    { cache: true, cacheKey: 'async-test', immediate: false }
  );

  // 虚拟滚动测试数据
  const virtualScrollItems = Array.from({ length: 10000 }, (_, i) => ({
    id: i,
    name: `Item ${i}`,
    value: Math.random() * 100,
  }));

  const {
    visibleItems,
    totalHeight,
    handleScroll,
  } = useVirtualScroll({
    items: virtualScrollItems,
    itemHeight: 50,
    containerHeight: 300,
  });

  // 性能测试函数
  const runPerformanceTest = () => {
    measureFunction('Performance Test', () => {
      // 模拟一些计算密集型操作
      let result = 0;
      for (let i = 0; i < 1000000; i++) {
        result += Math.random();
      }
      return result;
    });
  };

  // 缓存测试函数
  const testCache = () => {
    const testData = { value: Math.random(), timestamp: Date.now() };
    setCachedData(testData, 10000); // 10秒缓存
  };

  // 获取性能评分
  const getPerformanceScore = () => {
    if (!metrics.pageLoad) return 0;

    const { fcp, lcp, fid, cls } = metrics.pageLoad;
    let score = 100;

    // FCP 评分 (< 1.8s 为好)
    if (fcp > 1800) score -= 20;
    else if (fcp > 1000) score -= 10;

    // LCP 评分 (< 2.5s 为好)
    if (lcp > 2500) score -= 25;
    else if (lcp > 1500) score -= 15;

    // FID 评分 (< 100ms 为好)
    if (fid > 100) score -= 20;
    else if (fid > 50) score -= 10;

    // CLS 评分 (< 0.1 为好)
    if (cls > 0.1) score -= 15;
    else if (cls > 0.05) score -= 8;

    return Math.max(0, score);
  };

  const performanceScore = getPerformanceScore();

  // 性能指标表格数据
  const performanceTableData = [
    {
      key: 'fcp',
      metric: 'First Contentful Paint (FCP)',
      value: metrics.pageLoad?.fcp ? `${metrics.pageLoad.fcp.toFixed(2)}ms` : '-',
      status: !metrics.pageLoad?.fcp ? 'default' : metrics.pageLoad.fcp < 1800 ? 'success' : metrics.pageLoad.fcp < 3000 ? 'warning' : 'error',
      description: '首次内容绘制时间',
    },
    {
      key: 'lcp',
      metric: 'Largest Contentful Paint (LCP)',
      value: metrics.pageLoad?.lcp ? `${metrics.pageLoad.lcp.toFixed(2)}ms` : '-',
      status: !metrics.pageLoad?.lcp ? 'default' : metrics.pageLoad.lcp < 2500 ? 'success' : metrics.pageLoad.lcp < 4000 ? 'warning' : 'error',
      description: '最大内容绘制时间',
    },
    {
      key: 'fid',
      metric: 'First Input Delay (FID)',
      value: metrics.pageLoad?.fid ? `${metrics.pageLoad.fid.toFixed(2)}ms` : '-',
      status: !metrics.pageLoad?.fid ? 'default' : metrics.pageLoad.fid < 100 ? 'success' : metrics.pageLoad.fid < 300 ? 'warning' : 'error',
      description: '首次输入延迟',
    },
    {
      key: 'cls',
      metric: 'Cumulative Layout Shift (CLS)',
      value: metrics.pageLoad?.cls ? metrics.pageLoad.cls.toFixed(3) : '-',
      status: !metrics.pageLoad?.cls ? 'default' : metrics.pageLoad.cls < 0.1 ? 'success' : metrics.pageLoad.cls < 0.25 ? 'warning' : 'error',
      description: '累积布局偏移',
    },
  ];

  const performanceColumns = [
    {
      title: '性能指标',
      dataIndex: 'metric',
      key: 'metric',
    },
    {
      title: '当前值',
      dataIndex: 'value',
      key: 'value',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colorMap = {
          success: 'green',
          warning: 'orange',
          error: 'red',
          default: 'default',
        };
        const textMap = {
          success: '优秀',
          warning: '需要改进',
          error: '较差',
          default: '未知',
        };
        return <Tag color={colorMap[status as keyof typeof colorMap]}>{textMap[status as keyof typeof textMap]}</Tag>;
      },
    },
    {
      title: '说明',
      dataIndex: 'description',
      key: 'description',
    },
  ];

  return (
    <AuthGuard>
      <MainLayout>
        <ResponsiveContainer>
          <Title level={2}>性能优化演示</Title>
          <Paragraph>
            这个页面展示了我们实现的各种性能优化技术，包括性能监控、缓存管理、防抖节流、懒加载、虚拟滚动等。
          </Paragraph>

          {/* 性能总览 */}
          <Card title="性能总览" style={{ marginBottom: '24px' }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={6}>
                <Statistic
                  title="性能评分"
                  value={performanceScore}
                  suffix="/ 100"
                  prefix={<RocketOutlined />}
                  valueStyle={{
                    color: performanceScore >= 80 ? '#3f8600' : performanceScore >= 60 ? '#faad14' : '#cf1322'
                  }}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Statistic
                  title="内存使用"
                  value={memoryUsage ? memoryUsage.usage.toFixed(1) : 0}
                  suffix="%"
                  prefix={<HddOutlined />}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Statistic
                  title="缓存大小"
                  value={cacheManager.size()}
                  suffix="项"
                  prefix={<DatabaseOutlined />}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Statistic
                  title="页面加载时间"
                  value={metrics.pageLoad?.lcp ? (metrics.pageLoad.lcp / 1000).toFixed(2) : 0}
                  suffix="s"
                  prefix={<ClockCircleOutlined />}
                />
              </Col>
            </Row>
          </Card>

          {/* Web Vitals 详细指标 */}
          <Card title="Web Vitals 指标" style={{ marginBottom: '24px' }}>
            <Table
              dataSource={performanceTableData}
              columns={performanceColumns}
              pagination={false}
              size="small"
            />
          </Card>

          {/* 防抖和节流演示 */}
          <Card title="防抖和节流演示" style={{ marginBottom: '24px' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>输入测试文本：</Text>
                <input
                  type="text"
                  value={testValue}
                  onChange={(e) => setTestValue(e.target.value)}
                  placeholder="输入文本测试防抖和节流效果"
                  style={{
                    width: '100%',
                    padding: '8px',
                    marginTop: '8px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '6px',
                  }}
                />
              </div>
              <Row gutter={16}>
                <Col span={8}>
                  <Card size="small" title="原始值">
                    <Text code>{testValue || '(空)'}</Text>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small" title="防抖值 (500ms)">
                    <Text code>{debouncedValue || '(空)'}</Text>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small" title="节流值 (1000ms)">
                    <Text code>{throttledValue || '(空)'}</Text>
                  </Card>
                </Col>
              </Row>
            </Space>
          </Card>

          {/* 缓存演示 */}
          <Card title="缓存管理演示" style={{ marginBottom: '24px' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>缓存数据：</Text>
                <Text code style={{ marginLeft: '8px' }}>
                  {JSON.stringify(cachedData)}
                </Text>
              </div>
              <Space>
                <Button onClick={testCache} type="primary">
                  设置随机缓存数据
                </Button>
                <Button onClick={clearCachedData}>
                  清除缓存
                </Button>
                <Button onClick={() => cacheManager.clear()}>
                  清除所有缓存
                </Button>
              </Space>
            </Space>
          </Card>

          {/* 异步数据演示 */}
          <Card title="异步数据缓存演示" style={{ marginBottom: '24px' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>异步数据：</Text>
                {asyncLoading ? (
                  <Text style={{ marginLeft: '8px' }}>加载中...</Text>
                ) : (
                  <Text code style={{ marginLeft: '8px' }}>
                    {JSON.stringify(asyncData)}
                  </Text>
                )}
              </div>
              <Button onClick={executeAsync} loading={asyncLoading} type="primary">
                加载异步数据（带缓存）
              </Button>
            </Space>
          </Card>

          {/* 性能测试 */}
          <Card title="性能测试" style={{ marginBottom: '24px' }}>
            <Space>
              <Button onClick={runPerformanceTest} icon={<ThunderboltOutlined />}>
                运行性能测试
              </Button>
              <Button onClick={() => window.location.reload()} icon={<ReloadOutlined />}>
                刷新页面
              </Button>
            </Space>
          </Card>

          {/* 懒加载演示 */}
          <Card title="懒加载演示" style={{ marginBottom: '24px' }}>
            <div style={{ height: '200px', overflow: 'auto', border: '1px solid #d9d9d9' }}>
              <div style={{ height: '150px', background: '#f5f5f5', padding: '20px' }}>
                <Text>向下滚动查看懒加载图片</Text>
              </div>
              <div ref={lazyRef} style={{ padding: '20px' }}>
                <Text strong>懒加载状态：</Text>
                <Tag color={isIntersecting ? 'green' : 'default'}>
                  {isIntersecting ? '已进入视口' : '未进入视口'}
                </Tag>
                <Tag color={isLoaded ? 'blue' : 'default'}>
                  {isLoaded ? '已加载' : '未加载'}
                </Tag>
                {isIntersecting && (
                  <div style={{ marginTop: '16px' }}>
                    <LazyImage
                      src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400"
                      alt="懒加载测试图片"
                      width="100%"
                      height="200px"
                    />
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* 虚拟滚动演示 */}
          <Card title="虚拟滚动演示" style={{ marginBottom: '24px' }}>
            <Alert
              message="虚拟滚动优化"
              description={`这个列表包含 ${virtualScrollItems.length.toLocaleString()} 个项目，但只渲染可见的项目，大大提升了性能。`}
              type="info"
              style={{ marginBottom: '16px' }}
            />
            <div
              style={{
                height: '300px',
                border: '1px solid #d9d9d9',
                borderRadius: '6px',
                overflow: 'auto',
              }}
              onScroll={handleScroll}
            >
              <div style={{ height: totalHeight, position: 'relative' }}>
                {visibleItems.map(({ item, index }) => (
                  <div
                    key={item.id}
                    style={{
                      position: 'absolute',
                      top: index * 50,
                      left: 0,
                      right: 0,
                      height: 50,
                      padding: '12px 16px',
                      borderBottom: '1px solid #f0f0f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: index % 2 === 0 ? '#fafafa' : '#ffffff',
                    }}
                  >
                    <Text strong>{item.name}</Text>
                    <Progress
                      percent={item.value}
                      size="small"
                      style={{ width: '200px' }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </ResponsiveContainer>
      </MainLayout>
    </AuthGuard>
  );
}
