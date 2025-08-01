import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { message } from 'antd';
import { cacheManager, performanceMonitor, debounce } from '@/utils/performance';
import {
  handleError,
  handleNetworkError,
  handleServerError,
  handleAuthError,
  handleAuthorizationError,
  ErrorType,
  ErrorLevel,
} from '@/utils/errorHandler';

// 请求响应接口
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  success: boolean;
}

// 请求配置接口
export interface RequestConfig extends AxiosRequestConfig {
  cache?: boolean;
  cacheTTL?: number;
  skipErrorHandler?: boolean;
  showLoading?: boolean;
  retryCount?: number;
}

// 创建axios实例
const request: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求队列管理
class RequestQueue {
  private queue = new Map<string, Promise<any>>();

  // 添加请求到队列
  add<T>(key: string, request: Promise<T>): Promise<T> {
    if (this.queue.has(key)) {
      return this.queue.get(key);
    }

    const promise = request.finally(() => {
      this.queue.delete(key);
    });

    this.queue.set(key, promise);
    return promise;
  }

  // 取消请求
  cancel(key: string) {
    this.queue.delete(key);
  }

  // 清空队列
  clear() {
    this.queue.clear();
  }
}

const requestQueue = new RequestQueue();

// 请求拦截器
request.interceptors.request.use(
  (config: RequestConfig) => {
    // 性能监控 - 记录请求开始时间
    config.metadata = { startTime: performance.now() };

    // 从localStorage获取token
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    // 缓存处理
    if (config.cache !== false && config.method === 'get') {
      const cacheKey = `${config.url}_${JSON.stringify(config.params)}`;
      const cachedData = cacheManager.get(cacheKey);

      if (cachedData) {
        // 返回缓存数据
        return Promise.resolve({
          ...config,
          data: cachedData,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          fromCache: true,
        } as any);
      }
    }

    // 添加时间戳防止浏览器缓存（仅在未启用自定义缓存时）
    if (config.method === 'get' && config.cache === false) {
      config.params = {
        ...config.params,
        _t: Date.now(),
      };
    }

    return config;
  },
  (error) => {
    console.error('请求拦截器错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const config = response.config as RequestConfig;
    const { data } = response;

    // 性能监控 - 记录请求响应时间
    if (config.metadata?.startTime) {
      const responseTime = performance.now() - config.metadata.startTime;
      performanceMonitor.measureFunction(
        `API ${config.method?.toUpperCase()} ${config.url}`,
        () => responseTime
      );
    }

    // 如果是缓存响应，直接返回
    if ((response as any).fromCache) {
      return data;
    }

    // 如果是文件下载等特殊响应，直接返回
    if (response.config.responseType === 'blob') {
      return response;
    }

    // 缓存GET请求的成功响应
    if (config.cache !== false && config.method === 'get' && (data.code === 200 || data.success)) {
      const cacheKey = `${config.url}_${JSON.stringify(config.params)}`;
      const cacheTTL = config.cacheTTL || 5 * 60 * 1000; // 默认5分钟
      cacheManager.set(cacheKey, data, cacheTTL);
    }

    // 统一处理响应数据
    if (data.code === 200 || data.success) {
      return data;
    } else {
      // 业务错误处理
      if (!config.skipErrorHandler) {
        message.error(data.message || '请求失败');
      }
      return Promise.reject(new Error(data.message || '请求失败'));
    }
  },
  (error) => {
    const config = error.config as RequestConfig;

    // 网络错误处理
    if (!error.response) {
      if (!config?.skipErrorHandler) {
        handleNetworkError(error);
      }
      return Promise.reject(error);
    }

    const { status, data } = error.response;

    // 使用新的错误处理系统
    if (!config?.skipErrorHandler) {
      switch (status) {
        case 401:
          handleAuthError(data?.message || '登录已过期，请重新登录');
          // 清除本地存储的用户信息
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            localStorage.removeItem('userInfo');
            // 延迟跳转到登录页
            setTimeout(() => {
              window.location.href = '/login';
            }, 1500);
          }
          break;
        case 403:
          handleAuthorizationError(data?.message || '没有权限访问该资源');
          break;
        case 404:
          handleError({
            type: ErrorType.CLIENT,
            level: ErrorLevel.MEDIUM,
            message: data?.message || '请求的资源不存在',
            code: status,
            details: data,
          });
          break;
        case 422:
          handleError({
            type: ErrorType.VALIDATION,
            level: ErrorLevel.MEDIUM,
            message: data?.message || '请求参数验证失败',
            code: status,
            details: data,
          });
          break;
        case 500:
        case 502:
        case 503:
        case 504:
          handleServerError({
            message: data?.message || '服务器错误',
            code: status,
            details: data,
          });
          break;
        default:
          handleError({
            type: status >= 500 ? ErrorType.SERVER : ErrorType.CLIENT,
            level: status >= 500 ? ErrorLevel.HIGH : ErrorLevel.MEDIUM,
            message: data?.message || `请求失败 (${status})`,
            code: status,
            details: data,
          });
      }
    }

    return Promise.reject(error);
  }
);

// 封装常用的请求方法
export const http = {
  get: <T = any>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> => {
    const cacheKey = `${url}_${JSON.stringify(config?.params)}`;

    // 防止重复请求
    return requestQueue.add(cacheKey, request.get(url, config));
  },

  post: <T = any>(url: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> => {
    return request.post(url, data, config);
  },

  put: <T = any>(url: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> => {
    return request.put(url, data, config);
  },

  delete: <T = any>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> => {
    return request.delete(url, config);
  },

  patch: <T = any>(url: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> => {
    return request.patch(url, data, config);
  },

  // 带缓存的GET请求
  getCached: <T = any>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> => {
    return http.get(url, { ...config, cache: true });
  },

  // 批量请求
  batch: async <T = any>(requests: Array<() => Promise<T>>): Promise<T[]> => {
    const results = await Promise.allSettled(requests.map(req => req()));
    return results.map(result => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        console.error('批量请求失败:', result.reason);
        throw result.reason;
      }
    });
  },

  // 重试请求
  retry: async <T = any>(
    requestFn: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 1000
  ): Promise<T> => {
    let lastError: any;

    for (let i = 0; i <= maxRetries; i++) {
      try {
        return await requestFn();
      } catch (error) {
        lastError = error;

        if (i < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
        }
      }
    }

    throw lastError;
  },

  // 文件上传
  upload: <T = any>(url: string, formData: FormData, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    return request.post(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers,
      },
    });
  },

  // 文件下载
  download: (url: string, filename?: string, config?: AxiosRequestConfig): Promise<void> => {
    return request.get(url, {
      ...config,
      responseType: 'blob',
    }).then((response: any) => {
      const blob = new Blob([response.data]);
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    });
  },
};

// API 接口函数
export interface LoginParams {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userInfo: {
    id: number;
    username: string;
    nickname: string;
    email: string;
    avatar?: string;
    role: string;
    permissions: string[];
  };
}

// 登录接口
export const login = (params: LoginParams): Promise<ApiResponse<LoginResponse>> => {
  return http.post('/auth/login', params);
};

// 获取用户信息
export const getUserInfo = (): Promise<ApiResponse<LoginResponse['userInfo']>> => {
  return http.get('/auth/userinfo');
};

// 获取用户菜单
export const getUserMenus = (): Promise<ApiResponse<any[]>> => {
  return http.get('/auth/menus');
};

// 退出登录
export const logout = (): Promise<ApiResponse<null>> => {
  return http.post('/auth/logout');
};

export default request;
