'use client';

import React, { useState } from 'react';
import { Card, Radio, Space, Button, Typography, Divider } from 'antd';
import { 
  EditOutlined, 
  CodeOutlined, 
  EyeOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import RichTextEditor, { SimpleRichTextEditor, RichTextViewer } from './RichTextEditor';
import MarkdownEditor, { SimpleMarkdownEditor, MarkdownViewer } from './MarkdownEditor';

const { Title, Text } = Typography;

export type EditorType = 'rich' | 'markdown';
export type EditorMode = 'edit' | 'preview' | 'split';

interface EditorSelectorProps {
  value?: string;
  onChange?: (value: string) => void;
  defaultEditorType?: EditorType;
  defaultMode?: EditorMode;
  placeholder?: string;
  height?: number;
  showTypeSelector?: boolean;
  showModeSelector?: boolean;
  simple?: boolean;
  title?: string;
}

export default function EditorSelector({
  value = '',
  onChange,
  defaultEditorType = 'rich',
  defaultMode = 'edit',
  placeholder,
  height = 400,
  showTypeSelector = true,
  showModeSelector = true,
  simple = false,
  title,
}: EditorSelectorProps) {
  const [editorType, setEditorType] = useState<EditorType>(defaultEditorType);
  const [mode, setMode] = useState<EditorMode>(defaultMode);

  const handleChange = (content: string) => {
    onChange?.(content);
  };

  const handleEditorTypeChange = (type: EditorType) => {
    setEditorType(type);
    // 当切换编辑器类型时，可以在这里进行内容格式转换
    // 例如：HTML转Markdown或Markdown转HTML
  };

  const renderEditor = () => {
    if (mode === 'preview') {
      return editorType === 'rich' ? (
        <RichTextViewer content={value} />
      ) : (
        <MarkdownViewer content={value} height={height} />
      );
    }

    if (editorType === 'rich') {
      return simple ? (
        <SimpleRichTextEditor
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          height={height}
        />
      ) : (
        <RichTextEditor
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          height={height}
        />
      );
    } else {
      return simple ? (
        <SimpleMarkdownEditor
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          height={height}
        />
      ) : (
        <MarkdownEditor
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          height={height}
          preview={mode === 'split' ? 'live' : 'edit'}
        />
      );
    }
  };

  return (
    <Card>
      {/* 标题 */}
      {title && (
        <>
          <Title level={4} style={{ margin: 0 }}>
            {title}
          </Title>
          <Divider />
        </>
      )}

      {/* 控制栏 */}
      {(showTypeSelector || showModeSelector) && (
        <div style={{ marginBottom: '16px' }}>
          <Space size="large" wrap>
            {/* 编辑器类型选择 */}
            {showTypeSelector && (
              <Space>
                <Text strong>编辑器类型:</Text>
                <Radio.Group
                  value={editorType}
                  onChange={(e) => handleEditorTypeChange(e.target.value)}
                  size="small"
                >
                  <Radio.Button value="rich">
                    <EditOutlined /> 富文本
                  </Radio.Button>
                  <Radio.Button value="markdown">
                    <CodeOutlined /> Markdown
                  </Radio.Button>
                </Radio.Group>
              </Space>
            )}

            {/* 模式选择 */}
            {showModeSelector && (
              <Space>
                <Text strong>显示模式:</Text>
                <Radio.Group
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  size="small"
                >
                  <Radio.Button value="edit">
                    <EditOutlined /> 编辑
                  </Radio.Button>
                  {editorType === 'markdown' && (
                    <Radio.Button value="split">
                      <SwapOutlined /> 分屏
                    </Radio.Button>
                  )}
                  <Radio.Button value="preview">
                    <EyeOutlined /> 预览
                  </Radio.Button>
                </Radio.Group>
              </Space>
            )}
          </Space>
        </div>
      )}

      {/* 编辑器内容 */}
      {renderEditor()}

      {/* 底部信息 */}
      <div style={{ 
        marginTop: '8px', 
        padding: '8px 0', 
        borderTop: '1px solid #f0f0f0',
        fontSize: '12px',
        color: '#8c8c8c',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <Space>
          <Text type="secondary">
            当前模式: {editorType === 'rich' ? '富文本编辑器' : 'Markdown编辑器'}
          </Text>
          <Text type="secondary">
            字符数: {value.length}
          </Text>
        </Space>
        
        <Space>
          <Button 
            type="link" 
            size="small"
            onClick={() => onChange?.('')}
          >
            清空内容
          </Button>
        </Space>
      </div>
    </Card>
  );
}

// 智能编辑器选择器 - 根据内容类型自动选择编辑器
export function SmartEditorSelector({
  value = '',
  onChange,
  contentType,
  ...props
}: Omit<EditorSelectorProps, 'defaultEditorType'> & {
  contentType?: 'article' | 'documentation' | 'comment' | 'description';
}) {
  // 根据内容类型智能选择默认编辑器
  const getDefaultEditorType = (): EditorType => {
    switch (contentType) {
      case 'article':
        return 'rich'; // 文章使用富文本编辑器
      case 'documentation':
        return 'markdown'; // 文档使用Markdown编辑器
      case 'comment':
        return 'markdown'; // 评论使用Markdown编辑器
      case 'description':
        return 'rich'; // 描述使用富文本编辑器
      default:
        // 根据内容特征智能判断
        if (value.includes('# ') || value.includes('## ') || value.includes('```')) {
          return 'markdown';
        }
        if (value.includes('<p>') || value.includes('<div>') || value.includes('<strong>')) {
          return 'rich';
        }
        return 'rich'; // 默认使用富文本编辑器
    }
  };

  return (
    <EditorSelector
      value={value}
      onChange={onChange}
      defaultEditorType={getDefaultEditorType()}
      {...props}
    />
  );
}

// 轻量级编辑器 - 用于简单的文本编辑场景
export function LightweightEditor({
  value = '',
  onChange,
  placeholder = '请输入内容...',
  height = 200,
}: {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  height?: number;
}) {
  return (
    <EditorSelector
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      height={height}
      showTypeSelector={false}
      showModeSelector={false}
      simple={true}
      defaultEditorType="markdown"
    />
  );
}
