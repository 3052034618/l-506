## 5. 定时任务与通知系统设计

### 5.1 定时任务设计

#### 5.1.1 定时任务列表

| 任务名称 | Cron表达式 | 执行频率 | 优先级 | 说明 |
|---------|-----------|----------|--------|------|
| 业务数据采集 | `0 0 2 * * *` | 每日凌晨2点 | 高 | 从合同、采购、财务系统抓取数据 |
| 风险评分计算 | `0 30 2 * * *` | 每日凌晨2:30 | 高 | 基于最新业务数据计算风险评分 |
| 超期任务检查 | `0 0 3 * * *` | 每日凌晨3点 | 高 | 检查超期整改任务并执行升级 |
| 月度报告生成 | `0 0 1 1 * *` | 每月1号凌晨1点 | 高 | 生成上月审计报告 |
| 年度计划生成 | `0 0 1 12 * *` | 每年12月1号 | 中 | 自动生成下一年度审计计划草稿 |
| 任务提醒通知 | `0 0 9 * * *` | 每日上午9点 | 中 | 发送当日到期和即将到期任务提醒 |
| 数据归档 | `0 0 4 1 * *` | 每月1号凌晨4点 | 低 | 归档历史数据 |
| 日志清理 | `0 0 5 * * 0` | 每周日凌晨5点 | 低 | 清理超过保留期的操作日志 |

#### 5.1.2 任务调度框架

```typescript
// 任务基类
abstract class BaseJob {
  abstract name: string;
  abstract cronExpression: string;
  abstract priority: number;
  
  abstract execute(): Promise<void>;
  
  async run(): Promise<void> {
    const startTime = Date.now();
    const jobLog = await this.createJobLog();
    
    try {
      await this.execute();
      await this.updateJobLog(jobLog.id, 'success', Date.now() - startTime);
    } catch (error) {
      await this.updateJobLog(jobLog.id, 'failed', Date.now() - startTime, error);
      await this.sendAlert(error);
    }
  }
  
  private createJobLog(): Promise<JobLog>;
  private updateJobLog(id: number, status: string, duration: number, error?: any): Promise<void>;
  private sendAlert(error: any): Promise<void>;
}

// 数据采集任务
class DataCollectionJob extends BaseJob {
  name = 'data-collection';
  cronExpression = '0 0 2 * * *';
  priority = 1;
  
  async execute(): Promise<void> {
    const dataSources = await this.getDataSources();
    
    for (const source of dataSources) {
      try {
        await this.collectFromSource(source);
      } catch (error) {
        await this.logSourceError(source, error);
      }
    }
  }
  
  private async getDataSources(): Promise<DataSource[]>;
  private async collectFromSource(source: DataSource): Promise<void>;
  private async logSourceError(source: DataSource, error: any): Promise<void>;
}

// 风险计算任务
class RiskCalculationJob extends BaseJob {
  name = 'risk-calculation';
  cronExpression = '0 30 2 * * *';
  priority = 1;
  
  async execute(): Promise<void> {
    const activeModel = await this.getActiveRiskModel();
    const targets = await this.getActiveAuditTargets();
    
    for (const target of targets) {
      await this.calculateRiskScore(target, activeModel);
    }
    
    await this.detectRiskChanges();
  }
  
  private async calculateRiskScore(target: AuditTarget, model: RiskModel): Promise<void>;
  private async detectRiskChanges(): Promise<void>;
}

// 超期任务检查任务
class OverdueTaskCheckJob extends BaseJob {
  name = 'overdue-task-check';
  cronExpression = '0 0 3 * * *';
  priority = 1;
  
  async execute(): Promise<void> {
    const overdueTasks = await this.getOverdueTasks();
    
    for (const task of overdueTasks) {
      await this.processOverdueTask(task);
    }
  }
  
  private async getOverdueTasks(): Promise<TrackingTask[]>;
  private async processOverdueTask(task: TrackingTask): Promise<void>;
}

// 月度报告生成任务
class MonthlyReportJob extends BaseJob {
  name = 'monthly-report';
  cronExpression = '0 0 1 1 * *';
  priority = 1;
  
  async execute(): Promise<void> {
    const reportPeriod = this.getPreviousMonth();
    const statistics = await this.calculateStatistics(reportPeriod);
    const charts = await this.generateCharts(reportPeriod);
    
    const report = await this.createReportRecord(statistics, charts);
    await this.generatePdfReport(report);
    await this.generateExcelReport(report);
    await this.sendReportNotification(report);
  }
  
  private async calculateStatistics(period: string): Promise<ReportStatistics>;
  private async generateCharts(period: string): Promise<ChartData[]>;
  private async generatePdfReport(report: AuditReport): Promise<void>;
  private async generateExcelReport(report: AuditReport): Promise<void>;
}
```

### 5.2 通知系统设计

#### 5.2.1 通知类型与渠道

| 通知类型 | 触发场景 | 通知渠道 | 优先级 |
|---------|----------|----------|--------|
| 高风险预警 | 风险评分>=80分 | 系统通知 + 邮件 + 企业微信 | 紧急 |
| 风险变动预警 | 风险等级提升2级以上 | 系统通知 + 邮件 | 高 |
| 审计计划发布 | 年度审计计划发布 | 系统通知 + 邮件 | 高 |
| 审计员分配 | 分配到新的审计项目 | 系统通知 + 邮件 | 中 |
| 待确认通知 | 审计发现待被审计部门确认 | 系统通知 + 邮件 | 高 |
| 整改计划待审核 | 整改计划提交待审核 | 系统通知 | 中 |
| 任务即将到期 | 跟踪任务7天内到期 | 系统通知 | 中 |
| 任务到期提醒 | 跟踪任务当日到期 | 系统通知 + 邮件 | 高 |
| 任务超期预警 | 跟踪任务超期1-7天 | 系统通知 + 邮件 | 高 |
| 超期升级通知 | 任务超期8天以上 | 系统通知 + 邮件 + 企业微信 | 紧急 |
| 整改完成通知 | 整改完成待验证 | 系统通知 | 中 |
| 月度报告生成 | 月度审计报告已生成 | 系统通知 + 邮件 | 中 |
| 审计方案调整 | 审计方案调整影响相关人员 | 系统通知 + 邮件 | 中 |
| 异常操作告警 | 检测到异常操作行为 | 系统通知 + 邮件 | 高 |

#### 5.2.2 通知发送流程

```
┌─────────────────────────────────────────────────────────────────┐
│                    业务事件触发通知                               │
└─────────────────────────────────────┬───────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                    1. 创建通知记录                               │
│  - 确定通知类型、接收人、内容                                    │
│  - 存储到 notifications 表                                      │
└─────────────────────────────────────┬───────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                    2. 异步发送通知                               │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  渠道选择器:                                                 │ │
│  │  - 系统通知: 立即写入Redis队列                               │ │
│  │  - 邮件通知: 加入邮件发送队列                                │ │
│  │  - 企业微信: 调用Webhook接口                                 │ │
│  │  - 短信: 调用短信网关(可选)                                  │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────┬───────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                    3. WebSocket实时推送                          │
│  - 向在线用户推送通知                                           │
│  - 更新未读通知数量                                             │
└─────────────────────────────────────┬───────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                    4. 更新发送状态                               │
│  - 记录发送结果                                                 │
│  - 失败重试(最多3次)                                            │
└─────────────────────────────────────────────────────────────────┘
```

#### 5.2.3 预警推送机制

**企业微信/钉钉群推送:**

```typescript
interface WeChatWorkMessage {
  msgtype: 'text' | 'markdown' | 'news';
  content?: string;
  markdown?: {
    content: string;
  };
  mentioned_list?: string[];
  mentioned_mobile_list?: string[];
}

class AlertService {
  async sendToAuditGroup(alert: Alert): Promise<void> {
    const message = this.formatAlertMessage(alert);
    await this.callWeChatWorkWebhook(message);
    await this.logAlertSent(alert);
  }
  
  private formatAlertMessage(alert: Alert): WeChatWorkMessage {
    const severityColor = alert.severity === 'critical' 
      ? '<font color="warning">⚠️ 紧急</font>'
      : alert.severity === 'high'
        ? '<font color="info">🔴 高</font>'
        : '<font color="comment">🟡 中</font>';
    
    return {
      msgtype: 'markdown',
      markdown: {
        content: `
## 审计异常预警

**预警等级**: ${severityColor}
**预警类型**: ${alert.type}
**预警时间**: ${formatDateTime(alert.createdAt)}

**预警详情**:
${alert.details}

**相关对象**: ${alert.relatedTarget}

> 请相关人员及时处理，点击查看详情: [系统链接]
        `.trim()
      },
      mentioned_mobile_list: alert.mentions
    };
  }
}
```

**预警推送场景示例:**

1. **高风险对象预警**
   - 触发: 风险评分计算后发现高风险对象
   - 内容: 包含对象名称、风险分、主要风险点
   - 接收: 审计部门全员群 + 部门负责人

2. **超期升级预警**
   - 触发: 整改任务超期30天以上
   - 内容: 包含问题描述、超期天数、责任人
   - 接收: 审计部门群 + 分管领导

3. **数据采集异常**
   - 触发: 业务系统数据抓取失败
   - 内容: 包含数据源名称、失败原因
   - 接收: 系统管理员 + 技术支持群

### 5.3 外部系统集成设计

#### 5.3.1 业务系统数据采集

```typescript
// 数据源适配器接口
interface DataSourceAdapter {
  name: string;
  config: DataSourceConfig;
  
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  fetchIncrementalData(since: Date): Promise<BusinessData[]>;
  validateData(data: BusinessData[]): ValidationResult;
}

// 合同系统适配器
class ContractSystemAdapter implements DataSourceAdapter {
  name = 'contract';
  
  async fetchIncrementalData(since: Date): Promise<BusinessData[]> {
    const response = await this.api.get('/contracts', {
      params: { updated_since: since.toISOString() }
    });
    
    return response.data.map(item => this.transform(item));
  }
  
  private transform(contract: any): BusinessData {
    return {
      dataSource: 'contract',
      dataType: contract.type,
      dataPeriod: contract.signDate.substring(0, 7),
      dataContent: {
        contractNo: contract.contractNo,
        amount: contract.amount,
        partyA: contract.partyA,
        partyB: contract.partyB,
        status: contract.status,
        performanceRate: contract.performanceRate,
        overdueDays: contract.overdueDays
      },
      externalId: contract.id,
      targetId: this.mapToAuditTarget(contract.department)
    };
  }
}

// 采购系统适配器
class ProcurementSystemAdapter implements DataSourceAdapter {
  name = 'procurement';
  // 类似实现...
}

// 财务系统适配器
class FinanceSystemAdapter implements DataSourceAdapter {
  name = 'finance';
  // 类似实现...
}

// 数据采集服务
class DataCollectionService {
  private adapters: Map<string, DataSourceAdapter> = new Map();
  
  registerAdapter(adapter: DataSourceAdapter): void {
    this.adapters.set(adapter.name, adapter);
  }
  
  async collectAll(): Promise<CollectionResult> {
    const results: CollectionSourceResult[] = [];
    
    for (const [name, adapter] of this.adapters) {
      try {
        await adapter.connect();
        const data = await adapter.fetchIncrementalData(this.getLastRunTime(name));
        const validation = adapter.validateData(data);
        
        if (validation.valid) {
          await this.saveData(data);
          results.push({ source: name, success: true, count: data.length });
        } else {
          results.push({ source: name, success: false, errors: validation.errors });
        }
        
        this.updateLastRunTime(name);
      } catch (error) {
        results.push({ source: name, success: false, error: error.message });
      } finally {
        await adapter.disconnect();
      }
    }
    
    return {
      timestamp: new Date(),
      results,
      totalSuccess: results.filter(r => r.success).length,
      totalFailed: results.filter(r => !r.success).length
    };
  }
}
```

#### 5.3.2 企业微信/钉钉集成

```typescript
// 企业微信服务
class WeChatWorkService {
  private webhookUrl: string;
  
  constructor(config: WeChatWorkConfig) {
    this.webhookUrl = config.webhookUrl;
  }
  
  async sendMarkdown(content: string, mentions?: string[]): Promise<void> {
    const message = {
      msgtype: 'markdown',
      markdown: { content },
      mentioned_mobile_list: mentions
    };
    
    await axios.post(this.webhookUrl, message, {
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  async sendText(content: string, mentions?: string[]): Promise<void> {
    // 类似实现...
  }
  
  async sendCard(title: string, description: string, url: string): Promise<void> {
    // 发送图文卡片消息...
  }
}

// 邮件服务
class EmailService {
  private transporter: any;
  
  constructor(config: EmailConfig) {
    this.transporter = nodemailer.createTransport(config);
  }
  
  async send(options: EmailOptions): Promise<void> {
    await this.transporter.sendMail({
      from: options.from || 'audit-system@company.com',
      to: options.to,
      cc: options.cc,
      subject: options.subject,
      html: options.html,
      attachments: options.attachments
    });
  }
  
  async sendNotification(notification: Notification): Promise<void> {
    const template = this.getTemplate(notification.type);
    const html = this.renderTemplate(template, notification.data);
    
    await this.send({
      to: notification.user.email,
      subject: `[审计系统] ${notification.title}`,
      html
    });
  }
}
```
