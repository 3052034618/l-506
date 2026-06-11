## 6. 前端页面架构设计

### 6.1 路由配置

```typescript
// src/routes/index.tsx
const routes = [
  {
    path: '/login',
    element: <Login />,
    meta: { public: true }
  },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Dashboard />,
        meta: { title: '首页', icon: 'dashboard', permission: 'dashboard:view' }
      },
      // 风险评估模块
      {
        path: 'risk',
        children: [
          {
            index: true,
            element: <RiskDashboard />,
            meta: { title: '风险总览', permission: 'risk:view' }
          },
          {
            path: 'models',
            element: <RiskModelList />,
            meta: { title: '风险模型', permission: 'risk:model:view' }
          },
          {
            path: 'models/:id',
            element: <RiskModelDetail />,
            meta: { title: '模型详情', permission: 'risk:model:view' }
          },
          {
            path: 'targets',
            element: <AuditTargetList />,
            meta: { title: '审计对象', permission: 'target:view' }
          },
          {
            path: 'targets/:id',
            element: <AuditTargetDetail />,
            meta: { title: '对象详情', permission: 'target:view' }
          },
          {
            path: 'scores',
            element: <RiskScoreList />,
            meta: { title: '风险评分', permission: 'risk:score:view' }
          },
          {
            path: 'business-data',
            element: <BusinessDataList />,
            meta: { title: '业务数据', permission: 'business:data:view' }
          }
        ]
      },
      // 审计计划模块
      {
        path: 'plan',
        children: [
          {
            index: true,
            element: <AuditPlanList />,
            meta: { title: '审计计划', permission: 'plan:view' }
          },
          {
            path: 'create',
            element: <AuditPlanCreate />,
            meta: { title: '创建计划', permission: 'plan:create' }
          },
          {
            path: ':id',
            element: <AuditPlanDetail />,
            meta: { title: '计划详情', permission: 'plan:view' }
          },
          {
            path: 'projects',
            element: <AuditProjectList />,
            meta: { title: '审计项目', permission: 'project:view' }
          },
          {
            path: 'projects/:id',
            element: <AuditProjectDetail />,
            meta: { title: '项目详情', permission: 'project:view' }
          }
        ]
      },
      // 项目执行模块
      {
        path: 'execution',
        children: [
          {
            index: true,
            element: <ProjectExecutionList />,
            meta: { title: '项目执行', permission: 'execution:view' }
          },
          {
            path: 'projects/:id',
            element: <ProjectWorkspace />,
            meta: { title: '项目工作台', permission: 'execution:view' }
          },
          {
            path: 'evidence',
            element: <EvidenceFileList />,
            meta: { title: '证据文件', permission: 'evidence:view' }
          },
          {
            path: 'findings',
            element: <AuditFindingList />,
            meta: { title: '审计发现', permission: 'finding:view' }
          },
          {
            path: 'findings/:id',
            element: <AuditFindingDetail />,
            meta: { title: '发现详情', permission: 'finding:view' }
          },
          {
            path: 'issues',
            element: <IssueList />,
            meta: { title: '问题清单', permission: 'issue:view' }
          }
        ]
      },
      // 整改跟踪模块
      {
        path: 'rectification',
        children: [
          {
            index: true,
            element: <RectificationDashboard />,
            meta: { title: '整改跟踪', permission: 'rectification:view' }
          },
          {
            path: 'confirmations',
            element: <ConfirmationList />,
            meta: { title: '确认流程', permission: 'confirmation:view' }
          },
          {
            path: 'plans',
            element: <RectificationPlanList />,
            meta: { title: '整改计划', permission: 'rectification:plan:view' }
          },
          {
            path: 'plans/:id',
            element: <RectificationPlanDetail />,
            meta: { title: '整改详情', permission: 'rectification:plan:view' }
          },
          {
            path: 'tasks',
            element: <TrackingTaskList />,
            meta: { title: '跟踪任务', permission: 'task:view' }
          },
          {
            path: 'overdue',
            element: <OverdueTaskList />,
            meta: { title: '超期预警', permission: 'task:overdue:view' }
          }
        ]
      },
      // 报表统计模块
      {
        path: 'report',
        children: [
          {
            index: true,
            element: <ReportList />,
            meta: { title: '审计报告', permission: 'report:view' }
          },
          {
            path: ':id',
            element: <ReportDetail />,
            meta: { title: '报告详情', permission: 'report:view' }
          },
          {
            path: 'statistics',
            element: <StatisticsDashboard />,
            meta: { title: '统计分析', permission: 'statistics:view' }
          },
          {
            path: 'trends',
            element: <TrendAnalysis />,
            meta: { title: '趋势分析', permission: 'statistics:trend:view' }
          }
        ]
      },
      // 查询中心模块
      {
        path: 'query',
        children: [
          {
            index: true,
            element: <LifecycleQuery />,
            meta: { title: '全生命周期查询', permission: 'query:lifecycle:view' }
          },
          {
            path: 'logs',
            element: <OperationLogList />,
            meta: { title: '操作日志', permission: 'log:view' }
          },
          {
            path: 'export',
            element: <ExportCenter />,
            meta: { title: '导出中心', permission: 'export:view' }
          }
        ]
      },
      // 系统管理模块
      {
        path: 'system',
        children: [
          {
            index: true,
            element: <SystemSettings />,
            meta: { title: '系统设置', permission: 'system:settings:view' }
          },
          {
            path: 'users',
            element: <UserManagement />,
            meta: { title: '用户管理', permission: 'user:manage' }
          },
          {
            path: 'roles',
            element: <RoleManagement />,
            meta: { title: '角色管理', permission: 'role:manage' }
          },
          {
            path: 'permissions',
            element: <PermissionManagement />,
            meta: { title: '权限管理', permission: 'permission:manage' }
          },
          {
            path: 'data-sources',
            element: <DataSourceConfig />,
            meta: { title: '数据源配置', permission: 'datasource:manage' }
          },
          {
            path: 'notifications',
            element: <NotificationSettings />,
            meta: { title: '通知设置', permission: 'notification:manage' }
          }
        ]
      }
    ]
  }
];
```

### 6.2 页面组件层级

```
App.tsx
├── RouterProvider
└── MainLayout
    ├── Header
    │   ├── Logo
    │   ├── Breadcrumb
    │   ├── SearchBar
    │   ├── NotificationBell
    │   │   └── NotificationDropdown
    │   ├── UserMenu
    │   │   ├── Profile
    │   │   ├── Settings
    │   │   └── Logout
    │   └── AlertBadge
    ├── Sidebar
    │   ├── Menu (按权限动态渲染)
    │   └── CollapseButton
    └── Content
        ├── PageHeader
        ├── PageContent
        └── Footer
```

### 6.3 状态管理设计

```typescript
// src/store/index.ts
interface RootState {
  auth: AuthState;
  user: UserState;
  notification: NotificationState;
  risk: RiskState;
  auditPlan: AuditPlanState;
  project: ProjectState;
  finding: FindingState;
  rectification: RectificationState;
  report: ReportState;
  ui: UiState;
}

// auth slice
interface AuthState {
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  roles: string[];
  permissions: string[];
  loading: boolean;
  error: string | null;
}

// notification slice
interface NotificationState {
  items: Notification[];
  unreadCount: number;
  alerts: Alert[];
  unreadAlertCount: number;
  loading: boolean;
}

// ui slice
interface UiState {
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark';
  loading: boolean;
  modal: {
    visible: boolean;
    type: string | null;
    data: any;
  };
  message: {
    type: 'success' | 'error' | 'warning' | 'info' | null;
    content: string | null;
  };
}

// risk slice
interface RiskState {
  models: RiskModel[];
  currentModel: RiskModel | null;
  targets: AuditTarget[];
  currentTarget: AuditTarget | null;
  scores: RiskScore[];
  businessData: BusinessData[];
  riskTrend: TrendData[];
  riskDistribution: DistributionData[];
  loading: boolean;
}

// audit plan slice
interface AuditPlanState {
  plans: AuditPlan[];
  currentPlan: AuditPlan | null;
  projects: AuditProject[];
  currentProject: AuditProject | null;
  auditors: User[];
  assignments: AuditorAssignment[];
  loading: boolean;
}

// project execution slice
interface ProjectState {
  projects: AuditProject[];
  currentProject: AuditProject | null;
  evidenceFiles: EvidenceFile[];
  findings: AuditFinding[];
  issues: Issue[];
  timeline: TimelineEvent[];
  loading: boolean;
}

// rectification slice
interface RectificationState {
  confirmations: Confirmation[];
  plans: RectificationPlan[];
  currentPlan: RectificationPlan | null;
  tasks: TrackingTask[];
  overdueTasks: TrackingTask[];
  statistics: RectificationStatistics;
  loading: boolean;
}

// report slice
interface ReportState {
  reports: AuditReport[];
  currentReport: AuditReport | null;
  statistics: ReportStatistics;
  charts: ChartData[];
  loading: boolean;
}
```

### 6.4 核心页面组件设计

#### 6.4.1 首页仪表盘 (Dashboard)

```
Dashboard
├── StatisticsCards (4个关键指标卡片)
│   ├── 待处理任务数
│   ├── 高风险对象数
│   ├── 进行中项目数
│   └── 超期整改数
├── RiskLevelChart (风险等级分布饼图)
├── ProjectProgressChart (项目进展柱状图)
├── FindingTrendChart (问题发现趋势折线图)
├── RectificationRateChart (整改完成率趋势图)
├── RecentAlerts (最近预警列表)
├── MyTasks (我的待办任务)
└── RecentActivities (最近动态)
```

#### 6.4.2 风险总览页面 (RiskDashboard)

```
RiskDashboard
├── RiskFilter (筛选条件)
│   ├── 时间范围
│   ├── 风险等级
│   └── 审计对象类型
├── RiskHeatmap (风险热力图)
├── RiskRankingList (风险排名列表)
│   ├── 审计对象
│   ├── 风险评分
│   ├── 风险等级
│   ├── 较上期变动
│   └── 操作(查看详情)
├── RiskTrendChart (风险趋势图)
└── RiskDistributionByDept (各部门风险分布图)
```

#### 6.4.3 项目工作台 (ProjectWorkspace)

```
ProjectWorkspace
├── ProjectHeader
│   ├── 项目基本信息
│   ├── 项目状态
│   ├── 项目进度条
│   └── 操作按钮(启动/完成/取消)
├── ProjectTabs
│   ├── 概览
│   │   ├── 项目信息卡片
│   │   ├── 审计员列表
│   │   ├── 时间线
│   │   └── 风险评估信息
│   ├── 证据文件
│   │   ├── FileUpload (拖拽上传区)
│   │   ├── FileList (文件列表, 支持预览/下载)
│   │   └── FileFilter (按类型/时间筛选)
│   ├── 审计发现
│   │   ├── FindingList (发现列表)
│   │   ├── FindingForm (新增/编辑表单)
│   │   └── FindingDetail (详情抽屉)
│   ├── 问题清单
│   │   ├── IssueList (问题列表)
│   │   └── IssueStatusChart (问题状态统计)
│   └── 整改跟踪
│       ├── ConfirmationStatus (确认状态)
│       ├── RectificationPlan (整改计划)
│       └── TrackingTasks (跟踪任务)
```

#### 6.4.4 整改跟踪仪表盘 (RectificationDashboard)

```
RectificationDashboard
├── SummaryCards
│   ├── 待确认数
│   ├── 整改中数
│   ├── 已完成数
│   └── 超期数
├── RectificationProgress (整改进度总览)
├── OverdueWarningList (超期预警列表, 按超期天数排序)
│   ├── 问题描述
│   ├── 责任部门
│   ├── 责任人
│   ├── 超期天数
│   ├── 升级状态
│   └── 操作(催办/升级)
├── DepartmentRanking (各部门整改完成率排名)
│   ├── 部门名称
│   ├── 应完成数
│   ├── 已完成数
│   ├── 完成率
│   └── 趋势
└── Timeline (整改时间线)
```

#### 6.4.5 全生命周期查询页面 (LifecycleQuery)

```
LifecycleQuery
├── QueryForm (查询条件)
│   ├── 审计对象(多选, 支持搜索)
│   ├── 风险等级(多选)
│   ├── 时间范围(日期范围选择器)
│   ├── 项目状态(多选)
│   ├── 发现分类(多选)
│   └── 包含模块(多选)
├── QueryResultTabs
│   ├── 总览
│   │   ├── 统计摘要
│   │   └── 关键指标卡片
│   ├── 风险评估
│   │   └── RiskScoreTimeline (风险评分时间线)
│   ├── 审计计划
│   │   └── AuditPlanList (相关审计计划列表)
│   ├── 项目执行
│   │   ├── ProjectList (项目列表)
│   │   └── EvidenceList (证据文件列表)
│   ├── 审计发现
│   │   └── FindingList (发现列表)
│   └── 整改跟踪
│       ├── RectificationPlanList (整改计划列表)
│       └── TaskList (跟踪任务列表)
├── ExportButtons
│   ├── 导出查询结果 (Excel)
│   └── 批量导出证据包 (ZIP)
```

### 6.5 公共组件设计

#### 6.5.1 通用表单组件

```typescript
// 通用表单组件
interface FormProps<T> {
  fields: FormField[];
  initialValues?: T;
  onSubmit: (values: T) => Promise<void>;
  submitText?: string;
  loading?: boolean;
}

interface FormField {
  name: string;
  label: string;
  type: 'input' | 'textarea' | 'select' | 'date' | 'daterange' | 'number' | 'radio' | 'checkbox' | 'upload' | 'custom';
  required?: boolean;
  placeholder?: string;
  options?: SelectOption[];
  rules?: ValidationRule[];
  component?: React.ComponentType;
  dependencies?: string[];
}

// 常用表单组件
RiskLevelSelector      // 风险等级选择器
AuditTargetSelector    // 审计对象选择器
UserSelector           // 用户选择器
DateRangePicker        // 日期范围选择器
FileUploader           // 文件上传组件
RichTextEditor         // 富文本编辑器
```

#### 6.5.2 通用表格组件

```typescript
interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  pagination?: PaginationConfig;
  rowKey?: string;
  rowSelection?: RowSelection<T>;
  expandable?: ExpandableConfig<T>;
  onRowClick?: (record: T) => void;
}

interface Column<T> {
  title: string;
  dataIndex: keyof T | string;
  key: string;
  width?: number;
  align?: 'left' | 'center' | 'right';
  render?: (value: any, record: T, index: number) => React.ReactNode;
  sorter?: boolean | ((a: T, b: T) => number);
  filters?: FilterItem[];
  ellipsis?: boolean;
  fixed?: 'left' | 'right';
}

// 预设列渲染器
renderRiskLevel          // 渲染风险等级标签
renderStatus             // 渲染状态标签
renderDate               // 渲染日期
renderActions            // 渲染操作按钮
renderProgressBar        // 渲染进度条
renderUserAvatar         // 渲染用户头像
```

#### 6.5.3 图表组件

```typescript
// 图表组件库 (基于ECharts封装)
LineChart              // 折线图
BarChart               // 柱状图
PieChart               // 饼图
DoughnutChart          // 环形图
AreaChart              // 面积图
RadarChart             // 雷达图
HeatmapChart           // 热力图
GaugeChart             // 仪表盘
FunnelChart            // 漏斗图
TrendChart             // 趋势图(带对比)

interface ChartProps {
  data: any[];
  config: ChartConfig;
  height?: number | string;
  loading?: boolean;
}
```

#### 6.5.4 布局组件

```typescript
PageHeader           // 页面头部
SectionCard          // 区域卡片
StatCard             // 统计卡片
EmptyState           // 空状态
LoadingSpinner       // 加载状态
ErrorBoundary        // 错误边界
ConfirmModal         // 确认对话框
DetailDrawer         // 详情抽屉
```

### 6.6 全局样式与主题

```scss
// 主题变量
:root {
  --primary-color: #1890ff;
  --success-color: #52c41a;
  --warning-color: #faad14;
  --error-color: #ff4d4f;
  --info-color: #13c2c2;
  
  --risk-high-color: #ff4d4f;
  --risk-medium-color: #faad14;
  --risk-low-color: #52c41a;
  
  --text-primary: #262626;
  --text-secondary: #595959;
  --text-tertiary: #8c8c8c;
  
  --bg-primary: #ffffff;
  --bg-secondary: #fafafa;
  --bg-tertiary: #f0f2f5;
  
  --border-color: #d9d9d9;
  --border-radius: 8px;
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
}

// 工具类
.flex { display: flex; }
.flex-center { display: flex; align-items: center; justify-content: center; }
.flex-between { display: flex; align-items: center; justify-content: space-between; }
.text-center { text-align: center; }
.text-right { text-align: right; }
.text-ellipsis { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

// 风险等级标签
.risk-tag-high {
  background: rgba(255, 77, 79, 0.1);
  color: var(--risk-high-color);
  border: 1px solid var(--risk-high-color);
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 500;
}

.risk-tag-medium {
  background: rgba(250, 173, 20, 0.1);
  color: var(--risk-medium-color);
  border: 1px solid var(--risk-medium-color);
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 500;
}

.risk-tag-low {
  background: rgba(82, 196, 26, 0.1);
  color: var(--risk-low-color);
  border: 1px solid var(--risk-low-color);
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 500;
}
```

### 6.7 权限控制设计

```typescript
// 路由守卫
const PrivateRoute = ({ children, permission }: { children: ReactNode; permission?: string }) => {
  const { isAuthenticated, permissions } = useAppSelector(state => state.auth);
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (permission && !permissions.includes(permission)) {
    return <ForbiddenPage />;
  }
  
  return <>{children}</>;
};

// 按钮级别权限控制
const hasPermission = (permission: string): boolean => {
  const { permissions } = useAppSelector(state => state.auth);
  return permissions.includes(permission);
};

const PermissionButton = ({ permission, children, ...props }) => {
  if (!hasPermission(permission)) {
    return null;
  }
  return <Button {...props}>{children}</Button>;
};

// 权限列表常量
const PERMISSIONS = {
  // 风险评估
  RISK_VIEW: 'risk:view',
  RISK_MODEL_MANAGE: 'risk:model:manage',
  RISK_CALCULATE: 'risk:calculate',
  
  // 审计计划
  PLAN_VIEW: 'plan:view',
  PLAN_CREATE: 'plan:create',
  PLAN_EDIT: 'plan:edit',
  PLAN_APPROVE: 'plan:approve',
  PLAN_PUBLISH: 'plan:publish',
  
  // 项目管理
  PROJECT_VIEW: 'project:view',
  PROJECT_CREATE: 'project:create',
  PROJECT_EDIT: 'project:edit',
  PROJECT_ASSIGN: 'project:assign',
  
  // 证据管理
  EVIDENCE_UPLOAD: 'evidence:upload',
  EVIDENCE_DOWNLOAD: 'evidence:download',
  EVIDENCE_DELETE: 'evidence:delete',
  
  // 发现管理
  FINDING_VIEW: 'finding:view',
  FINDING_CREATE: 'finding:create',
  FINDING_EDIT: 'finding:edit',
  FINDING_CLASSIFY: 'finding:classify',
  
  // 整改管理
  RECTIFICATION_VIEW: 'rectification:view',
  RECTIFICATION_SUBMIT: 'rectification:submit',
  RECTIFICATION_APPROVE: 'rectification:approve',
  TASK_ESCALATE: 'task:escalate',
  
  // 报表管理
  REPORT_VIEW: 'report:view',
  REPORT_GENERATE: 'report:generate',
  REPORT_EXPORT: 'report:export',
  
  // 查询中心
  QUERY_LIFECYCLE: 'query:lifecycle:view',
  EVIDENCE_EXPORT: 'evidence:export:batch',
  LOG_VIEW: 'log:view',
  
  // 系统管理
  USER_MANAGE: 'user:manage',
  ROLE_MANAGE: 'role:manage',
  PERMISSION_MANAGE: 'permission:manage',
  SYSTEM_SETTINGS: 'system:settings:manage',
  DATASOURCE_MANAGE: 'datasource:manage'
};
```
