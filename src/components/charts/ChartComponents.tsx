'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Spin } from 'antd';
import { useThemeStore } from '@/store/useThemeStore';

// 动态导入ECharts以避免SSR问题
const ReactECharts = dynamic(() => import('echarts-for-react'), {
  ssr: false,
  loading: () => <Spin size="large" style={{ display: 'block', textAlign: 'center', padding: '50px' }} />,
});

interface BaseChartProps {
  height?: number;
  loading?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

// 获取主题配置
const useChartTheme = () => {
  const { actualTheme } = useThemeStore();

  const isDark = actualTheme === 'dark';

  return {
    backgroundColor: isDark ? '#141414' : '#ffffff',
    textColor: isDark ? 'rgba(255, 255, 255, 0.85)' : 'rgba(0, 0, 0, 0.88)',
    axisLineColor: isDark ? '#424242' : '#d9d9d9',
    splitLineColor: isDark ? '#303030' : '#f0f0f0',
    tooltipBg: isDark ? '#1f1f1f' : '#ffffff',
    tooltipBorder: isDark ? '#424242' : '#d9d9d9',
  };
};

// 折线图组件
interface LineChartProps extends BaseChartProps {
  data: {
    categories: string[];
    series: {
      name: string;
      data: number[];
      color?: string;
    }[];
  };
  title?: string;
}

export function LineChart({
  data,
  title,
  height = 300,
  loading = false,
  className,
  style
}: LineChartProps) {
  const theme = useChartTheme();

  const option = {
    backgroundColor: theme.backgroundColor,
    title: title ? {
      text: title,
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.textColor,
      },
    } : undefined,
    tooltip: {
      trigger: 'axis',
      backgroundColor: theme.tooltipBg,
      borderColor: theme.tooltipBorder,
      textStyle: {
        color: theme.textColor,
      },
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#6a7985',
        },
      },
    },
    legend: {
      data: data.series.map(s => s.name),
      bottom: 0,
      textStyle: {
        color: theme.textColor,
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: title ? '15%' : '10%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: data.categories,
      axisLine: {
        lineStyle: {
          color: theme.axisLineColor,
        },
      },
      axisLabel: {
        color: theme.textColor,
      },
      splitLine: {
        lineStyle: {
          color: theme.splitLineColor,
        },
      },
    },
    yAxis: {
      type: 'value',
      axisLine: {
        lineStyle: {
          color: theme.axisLineColor,
        },
      },
      axisLabel: {
        color: theme.textColor,
      },
      splitLine: {
        lineStyle: {
          color: theme.splitLineColor,
        },
      },
    },
    series: data.series.map(s => ({
      name: s.name,
      type: 'line',
      data: s.data,
      smooth: true,
      itemStyle: s.color ? { color: s.color } : undefined,
      areaStyle: {
        opacity: 0.1,
      },
    })),
  };

  return (
    <div className={className} style={style}>
      <ReactECharts
        option={option}
        style={{ height: `${height}px` }}
        showLoading={loading}
      />
    </div>
  );
}

// 柱状图组件
interface BarChartProps extends BaseChartProps {
  data: {
    categories: string[];
    series: {
      name: string;
      data: number[];
      color?: string;
    }[];
  };
  title?: string;
  horizontal?: boolean;
}

export function BarChart({
  data,
  title,
  horizontal = false,
  height = 300,
  loading = false,
  className,
  style
}: BarChartProps) {
  const theme = useChartTheme();

  const option = {
    backgroundColor: theme.backgroundColor,
    title: title ? {
      text: title,
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.textColor,
      },
    } : undefined,
    tooltip: {
      trigger: 'axis',
      backgroundColor: theme.tooltipBg,
      borderColor: theme.tooltipBorder,
      textStyle: {
        color: theme.textColor,
      },
      axisPointer: {
        type: 'shadow',
      },
    },
    legend: {
      data: data.series.map(s => s.name),
      bottom: 0,
      textStyle: {
        color: theme.textColor,
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: title ? '15%' : '10%',
      containLabel: true,
    },
    xAxis: {
      type: horizontal ? 'value' : 'category',
      data: horizontal ? undefined : data.categories,
      axisLine: {
        lineStyle: {
          color: theme.axisLineColor,
        },
      },
      axisLabel: {
        color: theme.textColor,
      },
      splitLine: {
        lineStyle: {
          color: theme.splitLineColor,
        },
      },
    },
    yAxis: {
      type: horizontal ? 'category' : 'value',
      data: horizontal ? data.categories : undefined,
      axisLine: {
        lineStyle: {
          color: theme.axisLineColor,
        },
      },
      axisLabel: {
        color: theme.textColor,
      },
      splitLine: {
        lineStyle: {
          color: theme.splitLineColor,
        },
      },
    },
    series: data.series.map(s => ({
      name: s.name,
      type: 'bar',
      data: s.data,
      itemStyle: s.color ? { color: s.color } : undefined,
    })),
  };

  return (
    <div className={className} style={style}>
      <ReactECharts
        option={option}
        style={{ height: `${height}px` }}
        showLoading={loading}
      />
    </div>
  );
}

// 饼图组件
interface PieChartProps extends BaseChartProps {
  data: {
    name: string;
    value: number;
    color?: string;
  }[];
  title?: string;
  showLegend?: boolean;
}

export function PieChart({
  data,
  title,
  showLegend = true,
  height = 300,
  loading = false,
  className,
  style
}: PieChartProps) {
  const theme = useChartTheme();

  const option = {
    backgroundColor: theme.backgroundColor,
    title: title ? {
      text: title,
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.textColor,
      },
    } : undefined,
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
      backgroundColor: theme.tooltipBg,
      borderColor: theme.tooltipBorder,
      textStyle: {
        color: theme.textColor,
      },
    },
    legend: showLegend ? {
      orient: 'vertical',
      left: 'left',
      data: data.map(d => d.name),
      textStyle: {
        color: theme.textColor,
      },
    } : undefined,
    series: [
      {
        name: '数据',
        type: 'pie',
        radius: ['40%', '70%'],
        center: showLegend ? ['60%', '50%'] : ['50%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
          position: 'center',
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold',
          },
        },
        labelLine: {
          show: false,
        },
        data: data.map(d => ({
          ...d,
          itemStyle: d.color ? { color: d.color } : undefined,
        })),
      },
    ],
  };

  return (
    <div className={className} style={style}>
      <ReactECharts
        option={option}
        style={{ height: `${height}px` }}
        showLoading={loading}
      />
    </div>
  );
}

// 仪表盘组件
interface GaugeChartProps extends BaseChartProps {
  value: number;
  max?: number;
  title?: string;
  unit?: string;
  color?: string[];
}

export function GaugeChart({
  value,
  max = 100,
  title,
  unit = '%',
  color = ['#67e0e3', '#37a2da', '#fd666d'],
  height = 300,
  loading = false,
  className,
  style
}: GaugeChartProps) {
  const theme = useChartTheme();

  const option = {
    backgroundColor: theme.backgroundColor,
    title: title ? {
      text: title,
      left: 'center',
      top: '10%',
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.textColor,
      },
    } : undefined,
    series: [
      {
        name: title || '指标',
        type: 'gauge',
        center: ['50%', '60%'],
        startAngle: 200,
        endAngle: -40,
        min: 0,
        max: max,
        splitNumber: 5,
        itemStyle: {
          color: '#FFAB91',
        },
        progress: {
          show: true,
          width: 30,
        },
        pointer: {
          show: false,
        },
        axisLine: {
          lineStyle: {
            width: 30,
          },
        },
        axisTick: {
          distance: -45,
          splitNumber: 5,
          lineStyle: {
            width: 2,
            color: '#999',
          },
        },
        splitLine: {
          distance: -52,
          length: 14,
          lineStyle: {
            width: 3,
            color: '#999',
          },
        },
        axisLabel: {
          distance: -20,
          color: theme.textColor,
          fontSize: 12,
        },
        anchor: {
          show: false,
        },
        title: {
          show: false,
        },
        detail: {
          valueAnimation: true,
          width: '60%',
          lineHeight: 40,
          borderRadius: 8,
          offsetCenter: [0, '-15%'],
          fontSize: 24,
          fontWeight: 'bolder',
          formatter: `{value}${unit}`,
          color: theme.textColor,
        },
        data: [
          {
            value: value,
          },
        ],
      },
    ],
  };

  return (
    <div className={className} style={style}>
      <ReactECharts
        option={option}
        style={{ height: `${height}px` }}
        showLoading={loading}
      />
    </div>
  );
}

// 雷达图组件
interface RadarChartProps extends BaseChartProps {
  data: {
    indicators: { name: string; max: number }[];
    series: {
      name: string;
      value: number[];
      color?: string;
    }[];
  };
  title?: string;
}

export function RadarChart({
  data,
  title,
  height = 300,
  loading = false,
  className,
  style
}: RadarChartProps) {
  const option = {
    title: title ? {
      text: title,
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold',
      },
    } : undefined,
    tooltip: {
      trigger: 'item',
    },
    legend: {
      data: data.series.map(s => s.name),
      bottom: 0,
    },
    radar: {
      indicator: data.indicators,
      center: ['50%', '50%'],
      radius: '60%',
    },
    series: [
      {
        name: '数据',
        type: 'radar',
        data: data.series.map(s => ({
          value: s.value,
          name: s.name,
          itemStyle: s.color ? { color: s.color } : undefined,
          areaStyle: {
            opacity: 0.1,
          },
        })),
      },
    ],
  };

  return (
    <div className={className} style={style}>
      <ReactECharts
        option={option}
        style={{ height: `${height}px` }}
        showLoading={loading}
      />
    </div>
  );
}
