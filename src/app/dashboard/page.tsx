'use client';

import React from 'react';
import { Card, Row, Col, Statistic, Typography, Space, Tag } from 'antd';
import { 
  UserOutlined, 
  FileTextOutlined, 
  EyeOutlined, 
  TrophyOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons';
import MainLayout from '@/components/layout/MainLayout';
import AuthGuard from '@/components/auth/AuthGuard';
import { LineChart, BarChart, PieChart, GaugeChart } from '@/components/charts/ChartComponents';

const { Title, Text } = Typography;

export default function DashboardPage() {
  return (
    <AuthGuard>
      <MainLayout>
        <div>
          <Title level={2} style={{ marginBottom: '24px' }}>
            📊 仪表盘
          </Title>

          {/* 数据概览卡片 */}
          <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="总用户数"
                  value={1128}
                  prefix={<UserOutlined />}
                  suffix={
                    <Tag color="green" style={{ marginLeft: '8px' }}>
                      <ArrowUpOutlined /> 12%
                    </Tag>
                  }
                  valueStyle={{ color: '#3f8600' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="总文章数"
                  value={234}
                  prefix={<FileTextOutlined />}
                  suffix={
                    <Tag color="blue" style={{ marginLeft: '8px' }}>
                      <ArrowUpOutlined /> 8%
                    </Tag>
                  }
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="总浏览量"
                  value={89563}
                  prefix={<EyeOutlined />}
                  suffix={
                    <Tag color="orange" style={{ marginLeft: '8px' }}>
                      <ArrowUpOutlined /> 25%
                    </Tag>
                  }
                  valueStyle={{ color: '#fa8c16' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="今日访问"
                  value={2456}
                  prefix={<TrophyOutlined />}
                  suffix={
                    <Tag color="red" style={{ marginLeft: '8px' }}>
                      <ArrowDownOutlined /> 3%
                    </Tag>
                  }
                  valueStyle={{ color: '#cf1322' }}
                />
              </Card>
            </Col>
          </Row>

          {/* 数据可视化图表 */}
          <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
            <Col xs={24} lg={12}>
              <Card title="📈 访问趋势">
                <LineChart
                  data={{
                    categories: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
                    series: [
                      {
                        name: '页面浏览量',
                        data: [8200, 9320, 9010, 9340, 12900, 13300, 14200],
                        color: '#1890ff',
                      },
                      {
                        name: '用户访问量',
                        data: [3200, 4320, 3010, 4340, 5900, 6300, 7200],
                        color: '#52c41a',
                      },
                    ],
                  }}
                  height={300}
                />
              </Card>
            </Col>
            
            <Col xs={24} lg={12}>
              <Card title="📊 用户分布">
                <PieChart
                  data={[
                    { name: '新用户', value: 335, color: '#1890ff' },
                    { name: '活跃用户', value: 310, color: '#52c41a' },
                    { name: '沉睡用户', value: 234, color: '#faad14' },
                    { name: '流失用户', value: 135, color: '#f5222d' },
                  ]}
                  height={300}
                  showLegend={true}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
            <Col xs={24} lg={12}>
              <Card title="📱 设备类型统计">
                <BarChart
                  data={{
                    categories: ['桌面端', '移动端', '平板端', '其他'],
                    series: [
                      {
                        name: '访问量',
                        data: [12000, 8500, 3200, 1800],
                        color: '#722ed1',
                      },
                    ],
                  }}
                  height={300}
                />
              </Card>
            </Col>
            
            <Col xs={24} lg={12}>
              <Card title="💻 系统状态">
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={8}>
                    <GaugeChart
                      value={75}
                      title="CPU使用率"
                      height={200}
                      color={['#67e0e3', '#37a2da', '#fd666d']}
                    />
                  </Col>
                  <Col xs={24} sm={8}>
                    <GaugeChart
                      value={60}
                      title="内存使用率"
                      height={200}
                      color={['#91cc75', '#fac858', '#ee6666']}
                    />
                  </Col>
                  <Col xs={24} sm={8}>
                    <GaugeChart
                      value={45}
                      title="磁盘使用率"
                      height={200}
                      color={['#73c0de', '#3ba272', '#fc8452']}
                    />
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>

          {/* 快速操作 */}
          <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
            <Col span={24}>
              <Card title="🚀 快速操作">
                <Space wrap size="large">
                  <Card.Grid style={{ width: '25%', textAlign: 'center' }}>
                    <UserOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
                    <div style={{ marginTop: '8px' }}>用户管理</div>
                  </Card.Grid>
                  <Card.Grid style={{ width: '25%', textAlign: 'center' }}>
                    <FileTextOutlined style={{ fontSize: '24px', color: '#52c41a' }} />
                    <div style={{ marginTop: '8px' }}>内容管理</div>
                  </Card.Grid>
                  <Card.Grid style={{ width: '25%', textAlign: 'center' }}>
                    <TrophyOutlined style={{ fontSize: '24px', color: '#faad14' }} />
                    <div style={{ marginTop: '8px' }}>数据统计</div>
                  </Card.Grid>
                  <Card.Grid style={{ width: '25%', textAlign: 'center' }}>
                    <EyeOutlined style={{ fontSize: '24px', color: '#722ed1' }} />
                    <div style={{ marginTop: '8px' }}>系统监控</div>
                  </Card.Grid>
                </Space>
              </Card>
            </Col>
          </Row>
        </div>
      </MainLayout>
    </AuthGuard>
  );
}
