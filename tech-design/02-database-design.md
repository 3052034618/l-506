## 2. 数据库模型设计

### 2.1 实体关系图 (ERD)

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   users     │       │  roles      │       │ permissions │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │◄──┐   │ id (PK)     │◄──┐   │ id (PK)     │
│ username    │   │   │ name        │   │   │ name        │
│ email       │   │   │ description │   │   │ description │
│ password    │   │   └─────────────┘   │   └─────────────┘
│ real_name   │   │                     │
│ department  │   │                     │
│ created_at  │   │                     │
└─────────────┘   │                     │
        │         │                     │
        │         │                     │
        ▼         │                     │
┌─────────────┐   │    ┌─────────────┐  │    ┌─────────────┐
│ user_roles  │   │    │role_perm    │  │    │audit_targets│
├─────────────┤   │    ├─────────────┤  │    ├─────────────┤
│ id (PK)     │   │    │ id (PK)     │  │    │ id (PK)     │
│ user_id (FK)│───┘    │ role_id (FK)│──┘    │ name        │
│ role_id (FK)│────────│ perm_id (FK)│       │ code        │
└─────────────┘        └─────────────┘       │ type        │
                                             │ department  │
                                             │ description │
                                             └─────────────┘
                                                    │
                                                    │
                                                    ▼
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│ risk_models │       │ risk_scores │       │ business_data│
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │       │ id (PK)     │       │ id (PK)     │
│ name        │       │ target_id(FK)│──────►│ target_id(FK)│
│ description │       │ model_id(FK)│       │ data_source │
│ weight_config│      │ score       │       │ data_type   │
│ is_active   │       │ risk_level  │       │ data_content│
│ created_at  │       │ calculated_at│      │ collected_at│
└─────────────┘       └─────────────┘       └─────────────┘
       ▲                      ▲
       │                      │
       │                      │
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│audit_plans  │       │ audit_projects│      │auditor_assign│
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │       │ id (PK)     │       │ id (PK)     │
│ year        │       │ plan_id(FK) │◄──────│ project_id(FK)│
│ status      │       │ target_id(FK)│◄─────│ auditor_id(FK)│
│ created_by  │       │ title       │       │ role        │
│ created_at  │       │ status      │       │ assigned_at │
└─────────────┘       │ start_date  │       └─────────────┘
                      │ end_date    │
                      │ created_at  │
                      └─────────────┘
                             │
                             │
                             ▼
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│evidence_files│      │audit_findings│      │issue_lists  │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │       │ id (PK)     │       │ id (PK)     │
│ project_id(FK)│────►│ project_id(FK)│────►│ finding_id(FK)│
│ finding_id(FK)│     │ title       │       │ description │
│ file_name   │       │ description │       │ responsible │
│ file_path   │       │ risk_level  │       │ deadline    │
│ file_size   │       │ category    │       │ status      │
│ format_valid│       │ status      │       │ created_at  │
│ uploaded_by │       │ created_at  │       └─────────────┘
└─────────────┘       └─────────────┘
                             │
                             │
                             ▼
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│confirmation │       │rectification│       │tracking_tasks│
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │       │ id (PK)     │       │ id (PK)     │
│ finding_id(FK)│────►│ finding_id(FK)│────►│ rect_id(FK) │
│ department  │       │ plan        │       │ task_name   │
│ confirmed_by│       │ expected_effect│    │ deadline    │
│ confirmed_at│       │ start_date  │       │ status      │
│ status      │       │ deadline    │       │ escalated   │
└─────────────┘       │ created_at  │       └─────────────┘
                      └─────────────┘
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│audit_reports│       │notifications│       │operation_logs│
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │       │ id (PK)     │       │ id (PK)     │
│ report_type │       │ user_id(FK) │       │ user_id(FK) │
│ report_month│       │ type        │       │ action      │
│ content     │       │ content     │       │ resource    │
│ file_path   │       │ is_read     │       │ ip_address  │
│ created_at  │       │ created_at  │       │ created_at  │
└─────────────┘       └─────────────┘       └─────────────┘
```

### 2.2 核心数据表结构

#### 2.2.1 用户与权限表

**users - 用户表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| username | VARCHAR | 50 | 否 | - | 用户名 |
| email | VARCHAR | 100 | 否 | - | 邮箱 |
| password | VARCHAR | 255 | 否 | - | 密码(加密) |
| real_name | VARCHAR | 50 | 否 | - | 真实姓名 |
| department | VARCHAR | 100 | 是 | NULL | 所属部门 |
| position | VARCHAR | 50 | 是 | NULL | 职位 |
| phone | VARCHAR | 20 | 是 | NULL | 联系电话 |
| is_active | TINYINT | 1 | 否 | 1 | 是否启用 |
| last_login_at | DATETIME | - | 是 | NULL | 最后登录时间 |
| created_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | DATETIME | - | 否 | CURRENT_TIMESTAMP ON UPDATE | 更新时间 |
| **索引** | - | - | - | - | - |
| PRIMARY | - | - | - | - | (id) |
| UNIQUE | - | - | - | - | (username) |
| UNIQUE | - | - | - | - | (email) |

**roles - 角色表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| name | VARCHAR | 50 | 否 | - | 角色名称 |
| code | VARCHAR | 50 | 否 | - | 角色编码 |
| description | VARCHAR | 255 | 是 | NULL | 角色描述 |
| is_active | TINYINT | 1 | 否 | 1 | 是否启用 |
| created_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 创建时间 |

**permissions - 权限表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| name | VARCHAR | 50 | 否 | - | 权限名称 |
| code | VARCHAR | 100 | 否 | - | 权限编码 |
| resource | VARCHAR | 100 | 否 | - | 资源类型 |
| action | VARCHAR | 50 | 否 | - | 操作类型 |
| description | VARCHAR | 255 | 是 | NULL | 权限描述 |

#### 2.2.2 审计对象与风险评估表

**audit_targets - 审计对象表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| name | VARCHAR | 200 | 否 | - | 对象名称 |
| code | VARCHAR | 50 | 否 | - | 对象编码 |
| type | VARCHAR | 50 | 否 | - | 对象类型(部门/项目/子公司) |
| department | VARCHAR | 100 | 是 | NULL | 所属部门 |
| manager | VARCHAR | 50 | 是 | NULL | 负责人 |
| manager_contact | VARCHAR | 100 | 是 | NULL | 负责人联系方式 |
| description | TEXT | - | 是 | NULL | 对象描述 |
| is_active | TINYINT | 1 | 否 | 1 | 是否启用 |
| created_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 创建时间 |
| **索引** | - | - | - | - | - |
| PRIMARY | - | - | - | - | (id) |
| UNIQUE | - | - | - | - | (code) |
| INDEX | - | - | - | - | (type) |

**risk_models - 风险模型表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| name | VARCHAR | 100 | 否 | - | 模型名称 |
| code | VARCHAR | 50 | 否 | - | 模型编码 |
| description | TEXT | - | 是 | NULL | 模型描述 |
| weight_config | JSON | - | 否 | - | 权重配置JSON |
| scoring_rules | JSON | - | 否 | - | 评分规则JSON |
| risk_thresholds | JSON | - | 否 | - | 风险阈值配置 |
| is_active | TINYINT | 1 | 否 | 1 | 是否启用 |
| version | INT | - | 否 | 1 | 版本号 |
| created_by | BIGINT | - | 否 | - | 创建人ID |
| created_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 创建时间 |

**risk_scores - 风险评分表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| target_id | BIGINT | - | 否 | - | 审计对象ID |
| model_id | BIGINT | - | 否 | - | 风险模型ID |
| period_type | VARCHAR | 20 | 否 | 'year' | 周期类型 |
| period_value | VARCHAR | 20 | 否 | - | 周期值(如2024) |
| total_score | DECIMAL | 10,2 | 否 | 0.00 | 综合风险分 |
| risk_level | VARCHAR | 20 | 否 | - | 风险等级(高/中/低) |
| detail_scores | JSON | - | 是 | NULL | 各维度明细分数 |
| calculated_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 计算时间 |
| **索引** | - | - | - | - | - |
| PRIMARY | - | - | - | - | (id) |
| INDEX | - | - | - | - | (target_id, period_type, period_value) |
| INDEX | - | - | - | - | (risk_level) |

**business_data - 业务数据表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| target_id | BIGINT | - | 否 | - | 审计对象ID |
| data_source | VARCHAR | 50 | 否 | - | 数据来源(合同/采购/财务) |
| data_type | VARCHAR | 50 | 否 | - | 数据类型 |
| data_period | VARCHAR | 20 | 否 | - | 数据期间 |
| data_content | JSON | - | 否 | - | 数据内容JSON |
| external_id | VARCHAR | 100 | 是 | NULL | 外部系统ID |
| collected_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 采集时间 |
| **索引** | - | - | - | - | - |
| PRIMARY | - | - | - | - | (id) |
| INDEX | - | - | - | - | (target_id, data_source, data_period) |

#### 2.2.3 审计计划表

**audit_plans - 年度审计计划表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| plan_year | INT | - | 否 | - | 计划年度 |
| title | VARCHAR | 200 | 否 | - | 计划标题 |
| description | TEXT | - | 是 | NULL | 计划描述 |
| status | VARCHAR | 20 | 否 | 'draft' | 状态(草稿/已发布/执行中/已完成) |
| total_projects | INT | - | 否 | 0 | 项目总数 |
| created_by | BIGINT | - | 否 | - | 创建人ID |
| approved_by | BIGINT | - | 是 | NULL | 审批人ID |
| approved_at | DATETIME | - | 是 | NULL | 审批时间 |
| created_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 创建时间 |

**audit_projects - 审计项目表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| plan_id | BIGINT | - | 否 | - | 审计计划ID |
| target_id | BIGINT | - | 否 | - | 审计对象ID |
| title | VARCHAR | 200 | 否 | - | 项目标题 |
| description | TEXT | - | 是 | NULL | 项目描述 |
| project_type | VARCHAR | 50 | 否 | - | 项目类型 |
| risk_level | VARCHAR | 20 | 否 | - | 风险等级 |
| risk_score | DECIMAL | 10,2 | 否 | 0.00 | 风险评分 |
| status | VARCHAR | 20 | 否 | 'pending' | 状态(待开始/进行中/已完成/已取消) |
| start_date | DATE | - | 是 | NULL | 开始日期 |
| end_date | DATE | - | 是 | NULL | 结束日期 |
| actual_start | DATE | - | 是 | NULL | 实际开始日期 |
| actual_end | DATE | - | 是 | NULL | 实际结束日期 |
| created_by | BIGINT | - | 否 | - | 创建人ID |
| created_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 创建时间 |
| **索引** | - | - | - | - | - |
| PRIMARY | - | - | - | - | (id) |
| INDEX | - | - | - | - | (plan_id) |
| INDEX | - | - | - | - | (target_id) |
| INDEX | - | - | - | - | (status) |

**auditor_assignments - 审计员分配表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| project_id | BIGINT | - | 否 | - | 项目ID |
| auditor_id | BIGINT | - | 否 | - | 审计员ID |
| role | VARCHAR | 20 | 否 | 'member' | 角色(组长/成员) |
| workload | INT | - | 否 | 100 | 工作量分配(%) |
| assigned_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 分配时间 |
| **索引** | - | - | - | - | - |
| PRIMARY | - | - | - | - | (id) |
| UNIQUE | - | - | - | - | (project_id, auditor_id) |

#### 2.2.4 审计发现与问题清单表

**evidence_files - 证据文件表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| project_id | BIGINT | - | 否 | - | 项目ID |
| finding_id | BIGINT | - | 是 | NULL | 关联发现ID |
| file_name | VARCHAR | 255 | 否 | - | 文件名 |
| original_name | VARCHAR | 255 | 否 | - | 原始文件名 |
| file_path | VARCHAR | 500 | 否 | - | 文件存储路径 |
| file_size | BIGINT | - | 否 | 0 | 文件大小(字节) |
| file_type | VARCHAR | 50 | 否 | - | 文件类型 |
| file_hash | VARCHAR | 64 | 是 | NULL | 文件哈希(MD5) |
| format_valid | TINYINT | 1 | 否 | 1 | 格式是否有效 |
| validation_result | JSON | - | 是 | NULL | 校验结果 |
| uploaded_by | BIGINT | - | 否 | - | 上传人ID |
| uploaded_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 上传时间 |
| **索引** | - | - | - | - | - |
| PRIMARY | - | - | - | - | (id) |
| INDEX | - | - | - | - | (project_id) |
| INDEX | - | - | - | - | (finding_id) |

**audit_findings - 审计发现表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| project_id | BIGINT | - | 否 | - | 项目ID |
| title | VARCHAR | 200 | 否 | - | 发现标题 |
| description | TEXT | - | 否 | - | 发现描述 |
| risk_level | VARCHAR | 20 | 否 | - | 风险等级(高/中/低) |
| category | VARCHAR | 50 | 否 | - | 分类(合规/财务/运营等) |
| audit_criteria | TEXT | - | 是 | NULL | 审计依据 |
| status | VARCHAR | 20 | 否 | 'pending_confirm' | 状态 |
| discovered_by | BIGINT | - | 否 | - | 发现人ID |
| discovered_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 发现时间 |
| auto_classified | TINYINT | 1 | 否 | 1 | 是否自动分类 |
| classification_rule | VARCHAR | 100 | 是 | NULL | 分类规则 |
| **索引** | - | - | - | - | - |
| PRIMARY | - | - | - | - | (id) |
| INDEX | - | - | - | - | (project_id) |
| INDEX | - | - | - | - | (risk_level) |
| INDEX | - | - | - | - | (status) |

**issue_lists - 问题清单表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| finding_id | BIGINT | - | 否 | - | 发现ID |
| issue_no | VARCHAR | 50 | 否 | - | 问题编号 |
| description | TEXT | - | 否 | - | 问题描述 |
| responsible_department | VARCHAR | 100 | 否 | - | 责任部门 |
| responsible_person | VARCHAR | 50 | 否 | - | 责任人 |
| deadline | DATE | - | 否 | - | 整改期限 |
| status | VARCHAR | 20 | 否 | 'pending' | 状态 |
| created_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 创建时间 |

#### 2.2.5 整改跟踪表

**confirmations - 确认流程表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| finding_id | BIGINT | - | 否 | - | 发现ID |
| department | VARCHAR | 100 | 否 | - | 被审计部门 |
| contact_person | VARCHAR | 50 | 否 | - | 联系人 |
| contact_info | VARCHAR | 100 | 是 | NULL | 联系方式 |
| confirmation_deadline | DATE | - | 否 | - | 确认期限 |
| confirmed_by | BIGINT | - | 是 | NULL | 确认人ID |
| confirmed_at | DATETIME | - | 是 | NULL | 确认时间 |
| confirmation_opinion | TEXT | - | 是 | NULL | 确认意见 |
| status | VARCHAR | 20 | 否 | 'pending' | 状态 |
| created_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 创建时间 |

**rectification_plans - 整改计划表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| finding_id | BIGINT | - | 否 | - | 发现ID |
| plan_content | TEXT | - | 否 | - | 整改计划内容 |
| expected_effect | TEXT | - | 否 | - | 期望效果 |
| start_date | DATE | - | 否 | - | 开始日期 |
| deadline | DATE | - | 否 | - | 整改期限 |
| actual_effect | TEXT | - | 是 | NULL | 实际效果 |
| actual_completion_date | DATE | - | 是 | NULL | 实际完成日期 |
| submitted_by | BIGINT | - | 否 | - | 提交人ID |
| status | VARCHAR | 20 | 否 | 'pending_review' | 状态 |
| created_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 创建时间 |
| deadline_comparison | JSON | - | 是 | NULL | 期限对比结果 |

**tracking_tasks - 整改跟踪任务表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| rectification_id | BIGINT | - | 否 | - | 整改计划ID |
| task_name | VARCHAR | 200 | 否 | - | 任务名称 |
| description | TEXT | - | 是 | NULL | 任务描述 |
| deadline | DATE | - | 否 | - | 截止日期 |
| assigned_to | BIGINT | - | 否 | - | 负责人ID |
| status | VARCHAR | 20 | 否 | 'pending' | 状态 |
| is_overdue | TINYINT | 1 | 否 | 0 | 是否超期 |
| escalated | TINYINT | 1 | 否 | 0 | 是否已升级 |
| escalated_at | DATETIME | - | 是 | NULL | 升级时间 |
| escalated_to | BIGINT | - | 是 | NULL | 升级至上级ID |
| completed_at | DATETIME | - | 是 | NULL | 完成时间 |
| created_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 创建时间 |
| **索引** | - | - | - | - | - |
| PRIMARY | - | - | - | - | (id) |
| INDEX | - | - | - | - | (rectification_id) |
| INDEX | - | - | - | - | (is_overdue, escalated) |
| INDEX | - | - | - | - | (deadline) |

#### 2.2.6 报表与日志表

**audit_reports - 审计报告表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| report_type | VARCHAR | 20 | 否 | 'monthly' | 报告类型 |
| report_period | VARCHAR | 20 | 否 | - | 报告期间 |
| title | VARCHAR | 200 | 否 | - | 报告标题 |
| summary | TEXT | - | 是 | NULL | 报告摘要 |
| statistics_data | JSON | - | 否 | - | 统计数据 |
| charts_data | JSON | - | 是 | NULL | 图表数据 |
| pdf_path | VARCHAR | 500 | 是 | NULL | PDF文件路径 |
| excel_path | VARCHAR | 500 | 是 | NULL | Excel文件路径 |
| generated_by | BIGINT | - | 否 | - | 生成人ID |
| created_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 创建时间 |

**notifications - 通知表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| user_id | BIGINT | - | 否 | - | 接收用户ID |
| type | VARCHAR | 50 | 否 | - | 通知类型 |
| title | VARCHAR | 200 | 否 | - | 通知标题 |
| content | TEXT | - | 否 | - | 通知内容 |
| related_type | VARCHAR | 50 | 是 | NULL | 关联类型 |
| related_id | BIGINT | - | 是 | NULL | 关联ID |
| is_read | TINYINT | 1 | 否 | 0 | 是否已读 |
| read_at | DATETIME | - | 是 | NULL | 阅读时间 |
| channel | VARCHAR | 20 | 否 | 'system' | 通知渠道 |
| created_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 创建时间 |
| **索引** | - | - | - | - | - |
| PRIMARY | - | - | - | - | (id) |
| INDEX | - | - | - | - | (user_id, is_read) |

**operation_logs - 操作日志表**

| 字段名 | 类型 | 长度 | 可空 | 默认 | 说明 |
|--------|------|------|------|------|------|
| id | BIGINT | - | 否 | AUTO_INCREMENT | 主键 |
| user_id | BIGINT | - | 是 | NULL | 操作用户ID |
| username | VARCHAR | 50 | 是 | NULL | 用户名 |
| operation | VARCHAR | 100 | 否 | - | 操作类型 |
| resource_type | VARCHAR | 50 | 否 | - | 资源类型 |
| resource_id | BIGINT | - | 是 | NULL | 资源ID |
| request_method | VARCHAR | 10 | 否 | - | 请求方法 |
| request_path | VARCHAR | 500 | 否 | - | 请求路径 |
| request_params | JSON | - | 是 | NULL | 请求参数 |
| response_status | INT | - | 否 | - | 响应状态 |
| ip_address | VARCHAR | 45 | 是 | NULL | IP地址 |
| user_agent | VARCHAR | 500 | 是 | NULL | 用户代理 |
| duration | INT | - | 否 | 0 | 执行时长(ms) |
| created_at | DATETIME | - | 否 | CURRENT_TIMESTAMP | 创建时间 |
| **索引** | - | - | - | - | - |
| PRIMARY | - | - | - | - | (id) |
| INDEX | - | - | - | - | (user_id, created_at) |
| INDEX | - | - | - | - | (resource_type, resource_id) |

### 2.3 数据库设计要点

1. **主键策略**：使用BIGINT自增主键，满足大数据量需求
2. **软删除**：关键表使用is_active字段实现软删除
3. **时间戳**：所有表包含created_at/updated_at字段
4. **JSON字段**：灵活存储配置、明细等非结构化数据
5. **索引优化**：
   - 主键索引
   - 唯一约束索引
   - 常用查询字段组合索引
   - 外键字段索引
6. **事务支持**：核心业务操作使用数据库事务保证数据一致性
7. **数据归档**：历史数据可按年度分区存储，提升查询性能
