## 3. API接口规范

### 3.1 通用规范

#### 3.1.1 基础信息

| 项 | 说明 |
|----|------|
| API前缀 | `/api/v1` |
| 数据格式 | JSON |
| 字符编码 | UTF-8 |
| 时间格式 | ISO 8601 (`YYYY-MM-DDTHH:mm:ss.sssZ`) |
| 认证方式 | Bearer Token (JWT) |

#### 3.1.2 通用响应格式

```typescript
interface ApiResponse<T> {
  code: number;           // 状态码: 200成功, 4xx客户端错误, 5xx服务器错误
  message: string;        // 响应消息
  data: T;                // 响应数据
  timestamp: number;      // 时间戳
  requestId: string;      // 请求ID, 用于追踪
}

interface PaginatedResponse<T> {
  items: T[];             // 数据列表
  total: number;          // 总数
  page: number;           // 当前页
  pageSize: number;       // 每页大小
  totalPages: number;     // 总页数
}
```

#### 3.1.3 错误码定义

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未认证 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 409 | 资源冲突 |
| 422 | 数据验证失败 |
| 429 | 请求过于频繁 |
| 500 | 服务器内部错误 |
| 502 | 网关错误 |
| 503 | 服务不可用 |

#### 3.1.4 分页参数

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| page | number | 1 | 页码 |
| pageSize | number | 20 | 每页大小, 最大100 |
| sortBy | string | created_at | 排序字段 |
| sortOrder | string | desc | 排序方向: asc/desc |

### 3.2 认证接口

#### 3.2.1 用户登录

```
POST /api/v1/auth/login
```

**请求体:**
```typescript
{
  username: string;
  password: string;
  remember?: boolean;
}
```

**响应:**
```typescript
{
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: number;
    username: string;
    realName: string;
    email: string;
    department: string;
    roles: string[];
    permissions: string[];
  };
}
```

#### 3.2.2 Token刷新

```
POST /api/v1/auth/refresh
```

**请求体:**
```typescript
{
  refreshToken: string;
}
```

#### 3.2.3 用户登出

```
POST /api/v1/auth/logout
```

#### 3.2.4 获取当前用户信息

```
GET /api/v1/auth/me
```

### 3.3 风险评估模块接口

#### 3.3.1 风险模型管理

```
GET    /api/v1/risk-models              # 获取风险模型列表
GET    /api/v1/risk-models/:id          # 获取风险模型详情
POST   /api/v1/risk-models              # 创建风险模型
PUT    /api/v1/risk-models/:id          # 更新风险模型
DELETE /api/v1/risk-models/:id          # 删除风险模型
POST   /api/v1/risk-models/:id/activate # 启用风险模型
```

#### 3.3.2 审计对象管理

```
GET    /api/v1/audit-targets            # 获取审计对象列表
GET    /api/v1/audit-targets/:id        # 获取审计对象详情
POST   /api/v1/audit-targets            # 创建审计对象
PUT    /api/v1/audit-targets/:id        # 更新审计对象
DELETE /api/v1/audit-targets/:id        # 删除审计对象
```

#### 3.3.3 风险评分管理

```
GET    /api/v1/risk-scores                          # 获取风险评分列表
GET    /api/v1/risk-scores/:id                      # 获取风险评分详情
GET    /api/v1/risk-scores/target/:targetId         # 获取对象的风险评分历史
POST   /api/v1/risk-scores/calculate                # 手动触发风险计算
POST   /api/v1/risk-scores/batch-calculate          # 批量计算风险评分
```

#### 3.3.4 业务数据管理

```
GET    /api/v1/business-data                        # 获取业务数据列表
GET    /api/v1/business-data/:id                    # 获取业务数据详情
GET    /api/v1/business-data/target/:targetId       # 获取对象的业务数据
POST   /api/v1/business-data/collect                # 手动触发数据采集
POST   /api/v1/business-data/batch-collect          # 批量采集数据
```

### 3.4 审计计划模块接口

#### 3.4.1 年度审计计划

```
GET    /api/v1/audit-plans                          # 获取审计计划列表
GET    /api/v1/audit-plans/:id                      # 获取审计计划详情
POST   /api/v1/audit-plans                          # 创建审计计划
PUT    /api/v1/audit-plans/:id                      # 更新审计计划
DELETE /api/v1/audit-plans/:id                      # 删除审计计划
POST   /api/v1/audit-plans/:id/generate-projects    # 自动生成审计项目
POST   /api/v1/audit-plans/:id/approve              # 审批审计计划
POST   /api/v1/audit-plans/:id/publish              # 发布审计计划
```

#### 3.4.2 审计项目管理

```
GET    /api/v1/audit-projects                       # 获取审计项目列表
GET    /api/v1/audit-projects/:id                   # 获取审计项目详情
POST   /api/v1/audit-projects                       # 创建审计项目
PUT    /api/v1/audit-projects/:id                   # 更新审计项目
DELETE /api/v1/audit-projects/:id                   # 删除审计项目
POST   /api/v1/audit-projects/:id/start             # 启动项目
POST   /api/v1/audit-projects/:id/complete          # 完成项目
POST   /api/v1/audit-projects/:id/cancel            # 取消项目
GET    /api/v1/audit-projects/:id/timeline          # 获取项目时间线
```

#### 3.4.3 审计员分配

```
GET    /api/v1/audit-projects/:id/auditors          # 获取项目审计员
POST   /api/v1/audit-projects/:id/auditors          # 分配审计员
PUT    /api/v1/audit-projects/:id/auditors/:userId  # 更新审计员分配
DELETE /api/v1/audit-projects/:id/auditors/:userId  # 移除审计员
POST   /api/v1/audit-projects/auto-assign           # 自动分配审计员
```

### 3.5 项目执行模块接口

#### 3.5.1 证据文件管理

```
GET    /api/v1/evidence-files                       # 获取证据文件列表
GET    /api/v1/evidence-files/:id                   # 获取证据文件详情
GET    /api/v1/evidence-files/:id/download          # 下载证据文件
POST   /api/v1/evidence-files/upload                # 上传证据文件
PUT    /api/v1/evidence-files/:id                   # 更新文件信息
DELETE /api/v1/evidence-files/:id                   # 删除证据文件
POST   /api/v1/evidence-files/:id/validate          # 重新校验文件格式
POST   /api/v1/evidence-files/batch-delete          # 批量删除证据文件
POST   /api/v1/evidence-files/batch-export          # 批量导出证据包
```

#### 3.5.2 审计发现管理

```
GET    /api/v1/audit-findings                       # 获取审计发现列表
GET    /api/v1/audit-findings/:id                   # 获取审计发现详情
POST   /api/v1/audit-findings                       # 创建审计发现
PUT    /api/v1/audit-findings/:id                   # 更新审计发现
DELETE /api/v1/audit-findings/:id                   # 删除审计发现
POST   /api/v1/audit-findings/:id/classify          # 自动分类风险等级
POST   /api/v1/audit-findings/:id/generate-issue    # 生成问题清单
POST   /api/v1/audit-findings/batch-classify        # 批量自动分类
```

#### 3.5.3 问题清单管理

```
GET    /api/v1/issue-lists                          # 获取问题清单列表
GET    /api/v1/issue-lists/:id                      # 获取问题清单详情
PUT    /api/v1/issue-lists/:id                      # 更新问题清单
POST   /api/v1/issue-lists/:id/trigger-confirmation # 触发确认流程
```

### 3.6 整改跟踪模块接口

#### 3.6.1 确认流程管理

```
GET    /api/v1/confirmations                        # 获取确认流程列表
GET    /api/v1/confirmations/:id                    # 获取确认流程详情
PUT    /api/v1/confirmations/:id                    # 更新确认信息
POST   /api/v1/confirmations/:id/confirm            # 提交确认意见
POST   /api/v1/confirmations/:id/reject             # 驳回确认
```

#### 3.6.2 整改计划管理

```
GET    /api/v1/rectification-plans                  # 获取整改计划列表
GET    /api/v1/rectification-plans/:id              # 获取整改计划详情
POST   /api/v1/rectification-plans                  # 创建整改计划
PUT    /api/v1/rectification-plans/:id              # 更新整改计划
POST   /api/v1/rectification-plans/:id/submit       # 提交整改计划
POST   /api/v1/rectification-plans/:id/approve      # 审批整改计划
POST   /api/v1/rectification-plans/:id/reject       # 驳回整改计划
POST   /api/v1/rectification-plans/:id/complete     # 完成整改
POST   /api/v1/rectification-plans/:id/verify       # 验证整改效果
GET    /api/v1/rectification-plans/:id/compare      # 获取期限对比结果
```

#### 3.6.3 跟踪任务管理

```
GET    /api/v1/tracking-tasks                       # 获取跟踪任务列表
GET    /api/v1/tracking-tasks/:id                   # 获取跟踪任务详情
PUT    /api/v1/tracking-tasks/:id                   # 更新跟踪任务
POST   /api/v1/tracking-tasks/:id/complete          # 完成跟踪任务
POST   /api/v1/tracking-tasks/:id/escalate          # 手动升级任务
GET    /api/v1/tracking-tasks/overdue               # 获取超期任务列表
```

### 3.7 报表统计模块接口

#### 3.7.1 审计报告管理

```
GET    /api/v1/audit-reports                        # 获取审计报告列表
GET    /api/v1/audit-reports/:id                    # 获取审计报告详情
GET    /api/v1/audit-reports/:id/download-pdf       # 下载PDF报告
GET    /api/v1/audit-reports/:id/download-excel     # 下载Excel报告
POST   /api/v1/audit-reports/generate               # 手动生成报告
POST   /api/v1/audit-reports/:id/regenerate         # 重新生成报告
DELETE /api/v1/audit-reports/:id                    # 删除报告
```

#### 3.7.2 统计数据接口

```
GET    /api/v1/statistics/dashboard                 # 获取首页统计数据
GET    /api/v1/statistics/project-progress          # 项目进展统计
GET    /api/v1/statistics/finding-rate              # 问题发现率统计
GET    /api/v1/statistics/rectification-rate        # 整改完成率统计
GET    /api/v1/statistics/processing-time           # 平均处理时长统计
GET    /api/v1/statistics/risk-distribution         # 风险分布统计
GET    /api/v1/statistics/trend                     # 趋势数据
```

### 3.8 查询与日志模块接口

#### 3.8.1 全生命周期查询

```
POST   /api/v1/query/lifecycle                      # 全生命周期查询
GET    /api/v1/query/lifecycle/:targetId            # 获取对象全生命周期记录
POST   /api/v1/query/export                         # 导出查询结果
POST   /api/v1/query/evidence-export                # 批量导出证据包
```

**查询参数:**
```typescript
{
  targetIds?: number[];           // 审计对象ID列表
  riskLevels?: string[];          // 风险等级
  startDate?: string;             // 开始时间
  endDate?: string;               // 结束时间
  projectStatus?: string[];       // 项目状态
  findingCategories?: string[];   // 发现分类
  includeModules?: string[];      // 包含模块: risk, plan, project, finding, rectification
}
```

#### 3.8.2 操作日志

```
GET    /api/v1/operation-logs                     # 获取操作日志列表
GET    /api/v1/operation-logs/:id                 # 获取操作日志详情
GET    /api/v1/operation-logs/export              # 导出操作日志
```

#### 3.8.3 通知管理

```
GET    /api/v1/notifications                      # 获取通知列表
GET    /api/v1/notifications/unread               # 获取未读通知数量
PUT    /api/v1/notifications/:id/read             # 标记已读
PUT    /api/v1/notifications/read-all             # 全部标记已读
DELETE /api/v1/notifications/:id                  # 删除通知
POST   /api/v1/notifications/batch-delete         # 批量删除通知
```

#### 3.8.4 预警推送

```
GET    /api/v1/alerts                             # 获取预警列表
GET    /api/v1/alerts/unread                      # 获取未读预警数量
POST   /api/v1/alerts/:id/acknowledge             # 确认预警
POST   /api/v1/alerts/:id/handle                  # 处理预警
```

### 3.9 系统管理接口

#### 3.9.1 用户管理

```
GET    /api/v1/users                              # 获取用户列表
GET    /api/v1/users/:id                          # 获取用户详情
POST   /api/v1/users                              # 创建用户
PUT    /api/v1/users/:id                          # 更新用户
DELETE /api/v1/users/:id                          # 删除用户
PUT    /api/v1/users/:id/password                 # 修改密码
POST   /api/v1/users/:id/enable                   # 启用用户
POST   /api/v1/users/:id/disable                  # 禁用用户
```

#### 3.9.2 角色与权限管理

```
GET    /api/v1/roles                              # 获取角色列表
GET    /api/v1/roles/:id                          # 获取角色详情
POST   /api/v1/roles                              # 创建角色
PUT    /api/v1/roles/:id                          # 更新角色
DELETE /api/v1/roles/:id                          # 删除角色
GET    /api/v1/permissions                        # 获取权限列表
PUT    /api/v1/roles/:id/permissions              # 分配权限
GET    /api/v1/users/:id/roles                    # 获取用户角色
PUT    /api/v1/users/:id/roles                    # 分配角色
```

### 3.10 WebSocket接口

#### 3.10.1 连接地址

```
wss://{host}/ws
```

#### 3.10.2 认证

连接时在query参数中携带token:
```
wss://{host}/ws?token={accessToken}
```

#### 3.10.3 事件类型

| 事件 | 说明 |
|------|------|
| `notification` | 新通知推送 |
| `alert` | 异常预警推送 |
| `task_status` | 任务状态变更 |
| `progress` | 报表/计算进度 |

#### 3.10.4 消息格式

```typescript
{
  type: string;           // 事件类型
  data: any;              // 消息数据
  timestamp: number;      // 时间戳
}
```

### 3.11 文件上传规范

#### 3.11.1 上传接口

```
POST /api/v1/evidence-files/upload
Content-Type: multipart/form-data
```

#### 3.11.2 支持的文件格式

| 类型 | 扩展名 | 大小限制 |
|------|--------|----------|
| 文档 | .pdf, .doc, .docx, .xls, .xlsx, .ppt, .pptx, .txt | 50MB |
| 图片 | .jpg, .jpeg, .png, .gif, .bmp, .tiff | 20MB |
| 压缩包 | .zip, .rar, .7z | 500MB |
| 其他 | .msg, .eml | 50MB |

#### 3.11.3 格式校验规则

1. 文件扩展名与实际内容类型匹配
2. 文件大小不超过限制
3. 文件未损坏且可正常打开
4. PDF文件版本兼容
5. Office文件无密码保护
6. 压缩包无病毒(可选, 集成杀毒引擎)
