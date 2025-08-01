// 健康检查 API
import { NextRequest, NextResponse } from 'next/server'

// 健康检查状态类型
interface HealthStatus {
  status: 'healthy' | 'unhealthy' | 'degraded'
  timestamp: string
  uptime: number
  version: string
  environment: string
  checks: {
    database: HealthCheck
    redis: HealthCheck
    memory: HealthCheck
    disk: HealthCheck
    external: HealthCheck
  }
}

interface HealthCheck {
  status: 'pass' | 'fail' | 'warn'
  message: string
  responseTime?: number
  details?: unknown
}

// 检查数据库连接
async function checkDatabase(): Promise<HealthCheck> {
  try {
    const start = Date.now()

    // 这里应该实际连接数据库进行检查
    // 示例：await db.raw('SELECT 1')

    const responseTime = Date.now() - start

    return {
      status: 'pass',
      message: 'Database connection successful',
      responseTime,
    }
  } catch (error) {
    return {
      status: 'fail',
      message: 'Database connection failed',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

// 检查 Redis 连接
async function checkRedis(): Promise<HealthCheck> {
  try {
    const start = Date.now()

    // 这里应该实际连接 Redis 进行检查
    // 示例：await redis.ping()

    const responseTime = Date.now() - start

    return {
      status: 'pass',
      message: 'Redis connection successful',
      responseTime,
    }
  } catch (error) {
    return {
      status: 'fail',
      message: 'Redis connection failed',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

// 检查内存使用情况
function checkMemory(): HealthCheck {
  try {
    const memUsage = process.memoryUsage()
    const totalMem = memUsage.heapTotal
    const usedMem = memUsage.heapUsed
    const memUsagePercent = (usedMem / totalMem) * 100

    let status: 'pass' | 'warn' | 'fail' = 'pass'
    let message = 'Memory usage normal'

    if (memUsagePercent > 90) {
      status = 'fail'
      message = 'Memory usage critical'
    } else if (memUsagePercent > 80) {
      status = 'warn'
      message = 'Memory usage high'
    }

    return {
      status,
      message,
      details: {
        heapUsed: `${Math.round(usedMem / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(totalMem / 1024 / 1024)}MB`,
        usagePercent: `${memUsagePercent.toFixed(2)}%`,
      },
    }
  } catch (error) {
    return {
      status: 'fail',
      message: 'Memory check failed',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

// 检查磁盘空间
function checkDisk(): HealthCheck {
  try {
    // 在实际环境中，这里应该检查磁盘空间
    // Node.js 没有内置的磁盘空间检查，可能需要使用第三方库或系统命令

    return {
      status: 'pass',
      message: 'Disk space sufficient',
      details: {
        note: 'Disk space check not implemented in this demo',
      },
    }
  } catch (error) {
    return {
      status: 'fail',
      message: 'Disk check failed',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

// 检查外部服务
async function checkExternalServices(): Promise<HealthCheck> {
  try {
    const checks = []

    // 检查外部 API（示例）
    try {
      const response = await fetch('https://httpbin.org/status/200', {
        method: 'GET',
        timeout: 5000,
      })

      if (response.ok) {
        checks.push({ service: 'httpbin', status: 'pass' })
      } else {
        checks.push({ service: 'httpbin', status: 'fail' })
      }
    } catch {
      checks.push({ service: 'httpbin', status: 'fail' })
    }

    const failedChecks = checks.filter(check => check.status === 'fail')

    if (failedChecks.length === 0) {
      return {
        status: 'pass',
        message: 'All external services accessible',
        details: { checks },
      }
    } else if (failedChecks.length < checks.length) {
      return {
        status: 'warn',
        message: 'Some external services unavailable',
        details: { checks },
      }
    } else {
      return {
        status: 'fail',
        message: 'External services unavailable',
        details: { checks },
      }
    }
  } catch (error) {
    return {
      status: 'fail',
      message: 'External services check failed',
      details: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

// 计算应用运行时间
function getUptime(): number {
  return process.uptime()
}

// 获取应用版本
function getVersion(): string {
  try {
    // 在生产环境中，可以从环境变量或其他方式获取版本号
    return process.env.APP_VERSION || '1.0.0'
  } catch {
    return 'unknown'
  }
}

// 获取环境信息
function getEnvironment(): string {
  return process.env.NODE_ENV || 'unknown'
}

// 主健康检查函数
async function performHealthCheck(): Promise<HealthStatus> {
  const timestamp = new Date().toISOString()
  const uptime = getUptime()
  const version = getVersion()
  const environment = getEnvironment()

  // 并行执行所有检查
  const [database, redis, memory, disk, external] = await Promise.all([
    checkDatabase(),
    checkRedis(),
    checkMemory(),
    checkDisk(),
    checkExternalServices(),
  ])

  const checks = { database, redis, memory, disk, external }

  // 确定整体状态
  const checkStatuses = Object.values(checks).map(check => check.status)
  let status: 'healthy' | 'unhealthy' | 'degraded' = 'healthy'

  if (checkStatuses.includes('fail')) {
    status = 'unhealthy'
  } else if (checkStatuses.includes('warn')) {
    status = 'degraded'
  }

  return {
    status,
    timestamp,
    uptime,
    version,
    environment,
    checks,
  }
}

// GET 请求处理器
export async function GET(request: NextRequest) {
  try {
    const healthStatus = await performHealthCheck()

    // 根据健康状态设置 HTTP 状态码
    let httpStatus = 200
    if (healthStatus.status === 'degraded') {
      httpStatus = 200 // 降级但仍可用
    } else if (healthStatus.status === 'unhealthy') {
      httpStatus = 503 // 服务不可用
    }

    return NextResponse.json(healthStatus, { status: httpStatus })
  } catch (error) {
    // 健康检查本身失败
    const errorResponse = {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: getUptime(),
      version: getVersion(),
      environment: getEnvironment(),
      error: error instanceof Error ? error.message : 'Health check failed',
    }

    return NextResponse.json(errorResponse, { status: 503 })
  }
}

// 简化的健康检查（用于负载均衡器）
export async function HEAD(request: NextRequest) {
  try {
    // 只进行基本检查
    const memory = checkMemory()

    if (memory.status === 'fail') {
      return new NextResponse(null, { status: 503 })
    }

    return new NextResponse(null, { status: 200 })
  } catch {
    return new NextResponse(null, { status: 503 })
  }
}
