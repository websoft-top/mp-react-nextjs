'use client';

import React, { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Spin } from 'antd';
import 'react-quill/dist/quill.snow.css';

// 动态导入ReactQuill以避免SSR问题
const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
  loading: () => <Spin size="large" style={{ display: 'block', textAlign: 'center', padding: '50px' }} />,
});

interface RichTextEditorProps {
  value?: string;
  onChange?: (content: string) => void;
  placeholder?: string;
  height?: number;
  readOnly?: boolean;
  theme?: 'snow' | 'bubble';
  modules?: any;
  formats?: string[];
}

export default function RichTextEditor({
  value = '',
  onChange,
  placeholder = '请输入内容...',
  height = 300,
  readOnly = false,
  theme = 'snow',
  modules: customModules,
  formats: customFormats,
}: RichTextEditorProps) {
  
  // 默认工具栏配置
  const defaultModules = useMemo(() => ({
    toolbar: {
      container: [
        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
        [{ 'font': [] }],
        [{ 'size': ['small', false, 'large', 'huge'] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ 'color': [] }, { 'background': [] }],
        [{ 'script': 'sub' }, { 'script': 'super' }],
        [{ 'list': 'ordered' }, { 'list': 'bullet' }],
        [{ 'indent': '-1' }, { 'indent': '+1' }],
        [{ 'direction': 'rtl' }],
        [{ 'align': [] }],
        ['blockquote', 'code-block'],
        ['link', 'image', 'video'],
        ['clean'],
      ],
      handlers: {
        image: function() {
          const input = document.createElement('input');
          input.setAttribute('type', 'file');
          input.setAttribute('accept', 'image/*');
          input.click();
          
          input.onchange = () => {
            const file = input.files?.[0];
            if (file) {
              // 这里可以实现图片上传逻辑
              const reader = new FileReader();
              reader.onload = (e) => {
                const quill = (this as any).quill;
                const range = quill.getSelection();
                quill.insertEmbed(range.index, 'image', e.target?.result);
              };
              reader.readAsDataURL(file);
            }
          };
        },
      },
    },
    clipboard: {
      matchVisual: false,
    },
    history: {
      delay: 1000,
      maxStack: 50,
      userOnly: true,
    },
  }), []);

  // 默认支持的格式
  const defaultFormats = [
    'header', 'font', 'size',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'script',
    'list', 'bullet', 'indent',
    'direction', 'align',
    'blockquote', 'code-block',
    'link', 'image', 'video',
  ];

  const modules = customModules || defaultModules;
  const formats = customFormats || defaultFormats;

  const handleChange = (content: string, delta: any, source: any, editor: any) => {
    onChange?.(content);
  };

  return (
    <div className="rich-text-editor">
      <ReactQuill
        theme={theme}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        readOnly={readOnly}
        modules={modules}
        formats={formats}
        style={{
          height: height,
          marginBottom: '42px', // 为工具栏留出空间
        }}
      />
      
      <style jsx global>{`
        .rich-text-editor .ql-editor {
          min-height: ${height - 42}px;
          font-size: 14px;
          line-height: 1.6;
        }
        
        .rich-text-editor .ql-toolbar {
          border-top: 1px solid #d9d9d9;
          border-left: 1px solid #d9d9d9;
          border-right: 1px solid #d9d9d9;
          border-radius: 6px 6px 0 0;
        }
        
        .rich-text-editor .ql-container {
          border-bottom: 1px solid #d9d9d9;
          border-left: 1px solid #d9d9d9;
          border-right: 1px solid #d9d9d9;
          border-radius: 0 0 6px 6px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif;
        }
        
        .rich-text-editor .ql-editor.ql-blank::before {
          color: #bfbfbf;
          font-style: normal;
        }
        
        .rich-text-editor .ql-editor:focus {
          outline: none;
        }
        
        .rich-text-editor .ql-toolbar .ql-picker-label:hover,
        .rich-text-editor .ql-toolbar .ql-picker-item:hover {
          color: #1890ff;
        }
        
        .rich-text-editor .ql-toolbar button:hover,
        .rich-text-editor .ql-toolbar button:focus {
          color: #1890ff;
        }
        
        .rich-text-editor .ql-toolbar button.ql-active {
          color: #1890ff;
        }
        
        .rich-text-editor .ql-snow .ql-picker.ql-expanded .ql-picker-options {
          border: 1px solid #d9d9d9;
          border-radius: 6px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }
        
        /* 自定义滚动条 */
        .rich-text-editor .ql-editor::-webkit-scrollbar {
          width: 6px;
        }
        
        .rich-text-editor .ql-editor::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 3px;
        }
        
        .rich-text-editor .ql-editor::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 3px;
        }
        
        .rich-text-editor .ql-editor::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }
      `}</style>
    </div>
  );
}

// 简化版富文本编辑器
export function SimpleRichTextEditor({
  value = '',
  onChange,
  placeholder = '请输入内容...',
  height = 200,
}: Omit<RichTextEditorProps, 'modules' | 'formats'>) {
  const simpleModules = useMemo(() => ({
    toolbar: [
      ['bold', 'italic', 'underline'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      ['link'],
      ['clean'],
    ],
  }), []);

  const simpleFormats = [
    'bold', 'italic', 'underline',
    'list', 'bullet',
    'link',
  ];

  return (
    <RichTextEditor
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      height={height}
      modules={simpleModules}
      formats={simpleFormats}
    />
  );
}

// 只读富文本显示器
export function RichTextViewer({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div 
      className={`rich-text-viewer ${className || ''}`}
      dangerouslySetInnerHTML={{ __html: content }}
      style={{
        padding: '12px',
        border: '1px solid #d9d9d9',
        borderRadius: '6px',
        backgroundColor: '#fafafa',
        minHeight: '100px',
        lineHeight: '1.6',
      }}
    />
  );
}
