'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Spin } from 'antd';
import '@uiw/react-md-editor/markdown-editor.css';

// 动态导入MDEditor以避免SSR问题
const MDEditor = dynamic(() => import('@uiw/react-md-editor'), {
  ssr: false,
  loading: () => <Spin size="large" style={{ display: 'block', textAlign: 'center', padding: '50px' }} />,
});

interface MarkdownEditorProps {
  value?: string;
  onChange?: (value?: string) => void;
  placeholder?: string;
  height?: number;
  preview?: 'live' | 'edit' | 'preview';
  hideToolbar?: boolean;
  visibleDragBar?: boolean;
  data?: {
    [key: string]: any;
  };
}

export default function MarkdownEditor({
  value = '',
  onChange,
  placeholder = '请输入Markdown内容...',
  height = 400,
  preview = 'live',
  hideToolbar = false,
  visibleDragBar = true,
  data,
}: MarkdownEditorProps) {
  
  const handleChange = (val?: string) => {
    onChange?.(val);
  };

  return (
    <div className="markdown-editor" data-color-mode="light">
      <MDEditor
        value={value}
        onChange={handleChange}
        preview={preview}
        hideToolbar={hideToolbar}
        visibleDragBar={visibleDragBar}
        height={height}
        data-color-mode="light"
        textareaProps={{
          placeholder,
          style: {
            fontSize: 14,
            lineHeight: 1.6,
            fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
          },
        }}
        {...data}
      />
      
      <style jsx global>{`
        .markdown-editor .w-md-editor {
          background-color: #fff;
        }
        
        .markdown-editor .w-md-editor-text-pre,
        .markdown-editor .w-md-editor-text-input,
        .markdown-editor .w-md-editor-text {
          font-size: 14px !important;
          line-height: 1.6 !important;
          font-family: Monaco, Menlo, "Ubuntu Mono", monospace !important;
        }
        
        .markdown-editor .w-md-editor-toolbar {
          border-bottom: 1px solid #d9d9d9;
          background-color: #fafafa;
        }
        
        .markdown-editor .w-md-editor-toolbar ul > li button {
          color: #666;
          border-radius: 4px;
        }
        
        .markdown-editor .w-md-editor-toolbar ul > li button:hover {
          color: #1890ff;
          background-color: #e6f7ff;
        }
        
        .markdown-editor .w-md-editor-text-pre .token.title {
          color: #1890ff;
        }
        
        .markdown-editor .w-md-editor-text-pre .token.bold {
          color: #d4380d;
        }
        
        .markdown-editor .w-md-editor-text-pre .token.code {
          color: #722ed1;
          background-color: #f9f0ff;
          padding: 2px 4px;
          border-radius: 3px;
        }
        
        .markdown-editor .w-md-editor-preview {
          background-color: #fff;
          padding: 16px;
        }
        
        .markdown-editor .w-md-editor-preview h1,
        .markdown-editor .w-md-editor-preview h2,
        .markdown-editor .w-md-editor-preview h3,
        .markdown-editor .w-md-editor-preview h4,
        .markdown-editor .w-md-editor-preview h5,
        .markdown-editor .w-md-editor-preview h6 {
          color: #262626;
          margin-top: 24px;
          margin-bottom: 16px;
        }
        
        .markdown-editor .w-md-editor-preview p {
          color: #595959;
          line-height: 1.6;
          margin-bottom: 16px;
        }
        
        .markdown-editor .w-md-editor-preview blockquote {
          border-left: 4px solid #1890ff;
          background-color: #f6ffed;
          padding: 16px;
          margin: 16px 0;
        }
        
        .markdown-editor .w-md-editor-preview code {
          background-color: #f5f5f5;
          color: #d4380d;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 13px;
        }
        
        .markdown-editor .w-md-editor-preview pre {
          background-color: #f5f5f5;
          border: 1px solid #d9d9d9;
          border-radius: 6px;
          padding: 16px;
          overflow-x: auto;
          margin: 16px 0;
        }
        
        .markdown-editor .w-md-editor-preview pre code {
          background-color: transparent;
          color: #262626;
          padding: 0;
        }
        
        .markdown-editor .w-md-editor-preview table {
          border-collapse: collapse;
          width: 100%;
          margin: 16px 0;
        }
        
        .markdown-editor .w-md-editor-preview table th,
        .markdown-editor .w-md-editor-preview table td {
          border: 1px solid #d9d9d9;
          padding: 8px 12px;
          text-align: left;
        }
        
        .markdown-editor .w-md-editor-preview table th {
          background-color: #fafafa;
          font-weight: 600;
        }
        
        .markdown-editor .w-md-editor-preview ul,
        .markdown-editor .w-md-editor-preview ol {
          padding-left: 24px;
          margin: 16px 0;
        }
        
        .markdown-editor .w-md-editor-preview li {
          margin-bottom: 4px;
        }
        
        .markdown-editor .w-md-editor-preview a {
          color: #1890ff;
          text-decoration: none;
        }
        
        .markdown-editor .w-md-editor-preview a:hover {
          text-decoration: underline;
        }
        
        .markdown-editor .w-md-editor-preview img {
          max-width: 100%;
          height: auto;
          border-radius: 6px;
          margin: 16px 0;
        }
        
        /* 自定义滚动条 */
        .markdown-editor .w-md-editor-text::-webkit-scrollbar,
        .markdown-editor .w-md-editor-preview::-webkit-scrollbar {
          width: 6px;
        }
        
        .markdown-editor .w-md-editor-text::-webkit-scrollbar-track,
        .markdown-editor .w-md-editor-preview::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 3px;
        }
        
        .markdown-editor .w-md-editor-text::-webkit-scrollbar-thumb,
        .markdown-editor .w-md-editor-preview::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 3px;
        }
        
        .markdown-editor .w-md-editor-text::-webkit-scrollbar-thumb:hover,
        .markdown-editor .w-md-editor-preview::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }
      `}</style>
    </div>
  );
}

// 简化版Markdown编辑器（只有编辑模式）
export function SimpleMarkdownEditor({
  value = '',
  onChange,
  placeholder = '请输入Markdown内容...',
  height = 300,
}: Omit<MarkdownEditorProps, 'preview' | 'hideToolbar' | 'visibleDragBar'>) {
  return (
    <MarkdownEditor
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      height={height}
      preview="edit"
      hideToolbar={false}
      visibleDragBar={false}
    />
  );
}

// Markdown预览器
export function MarkdownViewer({
  content,
  height = 400,
  className,
}: {
  content: string;
  height?: number;
  className?: string;
}) {
  return (
    <div className={`markdown-viewer ${className || ''}`} data-color-mode="light">
      <MDEditor.Markdown 
        source={content} 
        style={{ 
          padding: '16px',
          backgroundColor: '#fff',
          border: '1px solid #d9d9d9',
          borderRadius: '6px',
          minHeight: height,
        }}
      />
    </div>
  );
}
