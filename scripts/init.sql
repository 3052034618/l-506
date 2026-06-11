-- =====================================================
-- 智能审计管理系统 - 数据库初始化脚本
-- 版本: 1.0
-- 数据库: MySQL 8.0+
-- 引擎: InnoDB
-- 字符集: utf8mb4
-- =====================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------
-- 数据库创建
-- -----------------------------------------------------
DROP DATABASE IF EXISTS `audit_system`;
CREATE DATABASE `audit_system` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `audit_system`;

-- =====================================================
-- 1. 用户与权限模块表
-- =====================================================

-- -----------------------------------------------------
-- users - 用户表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` VARCHAR(50) NOT NULL COMMENT '用户名',
  `email` VARCHAR(100) NOT NULL COMMENT '邮箱',
  `password` VARCHAR(255) NOT NULL COMMENT '密码(加密)',
  `real_name` VARCHAR(50) NOT NULL COMMENT '真实姓名',
  `department` VARCHAR(100) DEFAULT NULL COMMENT '所属部门',
  `position` VARCHAR(50) DEFAULT NULL COMMENT '职位',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '联系电话',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `last_login_at` DATETIME DEFAULT NULL COMMENT '最后登录时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME DEFAULT NULL COMMENT '删除时间(软删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_email` (`email`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_deleted_at` (`deleted_at`),
  KEY `idx_department` (`department`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- -----------------------------------------------------
-- roles - 角色表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` VARCHAR(50) NOT NULL COMMENT '角色名称',
  `code` VARCHAR(50) NOT NULL COMMENT '角色编码',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '角色描述',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME DEFAULT NULL COMMENT '删除时间(软删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_deleted_at` (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';

-- -----------------------------------------------------
-- permissions - 权限表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `permissions`;
CREATE TABLE `permissions` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` VARCHAR(50) NOT NULL COMMENT '权限名称',
  `code` VARCHAR(100) NOT NULL COMMENT '权限编码',
  `resource` VARCHAR(100) NOT NULL COMMENT '资源类型',
  `action` VARCHAR(50) NOT NULL COMMENT '操作类型',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '权限描述',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_resource` (`resource`),
  KEY `idx_action` (`action`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='权限表';

-- -----------------------------------------------------
-- user_roles - 用户角色关联表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `user_roles`;
CREATE TABLE `user_roles` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `role_id` BIGINT NOT NULL COMMENT '角色ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_role` (`user_id`, `role_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_role_id` (`role_id`),
  CONSTRAINT `fk_user_roles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_user_roles_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户角色关联表';

-- -----------------------------------------------------
-- role_perm - 角色权限关联表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `role_perm`;
CREATE TABLE `role_perm` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `role_id` BIGINT NOT NULL COMMENT '角色ID',
  `perm_id` BIGINT NOT NULL COMMENT '权限ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_role_perm` (`role_id`, `perm_id`),
  KEY `idx_role_id` (`role_id`),
  KEY `idx_perm_id` (`perm_id`),
  CONSTRAINT `fk_role_perm_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_role_perm_perm` FOREIGN KEY (`perm_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色权限关联表';

-- =====================================================
-- 2. 审计对象与风险评估模块表
-- =====================================================

-- -----------------------------------------------------
-- audit_targets - 审计对象表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `audit_targets`;
CREATE TABLE `audit_targets` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` VARCHAR(200) NOT NULL COMMENT '对象名称',
  `code` VARCHAR(50) NOT NULL COMMENT '对象编码',
  `type` VARCHAR(50) NOT NULL COMMENT '对象类型(部门/项目/子公司)',
  `department` VARCHAR(100) DEFAULT NULL COMMENT '所属部门',
  `manager` VARCHAR(50) DEFAULT NULL COMMENT '负责人',
  `manager_contact` VARCHAR(100) DEFAULT NULL COMMENT '负责人联系方式',
  `description` TEXT DEFAULT NULL COMMENT '对象描述',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME DEFAULT NULL COMMENT '删除时间(软删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_type` (`type`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_deleted_at` (`deleted_at`),
  KEY `idx_department` (`department`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审计对象表';

-- -----------------------------------------------------
-- risk_models - 风险模型表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `risk_models`;
CREATE TABLE `risk_models` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` VARCHAR(100) NOT NULL COMMENT '模型名称',
  `code` VARCHAR(50) NOT NULL COMMENT '模型编码',
  `description` TEXT DEFAULT NULL COMMENT '模型描述',
  `weight_config` JSON NOT NULL COMMENT '权重配置JSON',
  `scoring_rules` JSON NOT NULL COMMENT '评分规则JSON',
  `risk_thresholds` JSON NOT NULL COMMENT '风险阈值配置',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `version` INT NOT NULL DEFAULT 1 COMMENT '版本号',
  `created_by` BIGINT NOT NULL COMMENT '创建人ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME DEFAULT NULL COMMENT '删除时间(软删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code_version` (`code`, `version`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_deleted_at` (`deleted_at`),
  KEY `idx_created_by` (`created_by`),
  CONSTRAINT `fk_risk_models_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='风险模型表';

-- -----------------------------------------------------
-- risk_scores - 风险评分表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `risk_scores`;
CREATE TABLE `risk_scores` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `target_id` BIGINT NOT NULL COMMENT '审计对象ID',
  `model_id` BIGINT NOT NULL COMMENT '风险模型ID',
  `period_type` VARCHAR(20) NOT NULL DEFAULT 'year' COMMENT '周期类型',
  `period_value` VARCHAR(20) NOT NULL COMMENT '周期值(如2024)',
  `total_score` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '综合风险分',
  `risk_level` VARCHAR(20) NOT NULL COMMENT '风险等级(高/中/低)',
  `detail_scores` JSON DEFAULT NULL COMMENT '各维度明细分数',
  `calculated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '计算时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_target_period` (`target_id`, `period_type`, `period_value`),
  KEY `idx_risk_level` (`risk_level`),
  KEY `idx_model_id` (`model_id`),
  KEY `idx_calculated_at` (`calculated_at`),
  CONSTRAINT `fk_risk_scores_target` FOREIGN KEY (`target_id`) REFERENCES `audit_targets` (`id`),
  CONSTRAINT `fk_risk_scores_model` FOREIGN KEY (`model_id`) REFERENCES `risk_models` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='风险评分表';

-- -----------------------------------------------------
-- business_data - 业务数据表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `business_data`;
CREATE TABLE `business_data` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `target_id` BIGINT NOT NULL COMMENT '审计对象ID',
  `data_source` VARCHAR(50) NOT NULL COMMENT '数据来源(合同/采购/财务)',
  `data_type` VARCHAR(50) NOT NULL COMMENT '数据类型',
  `data_period` VARCHAR(20) NOT NULL COMMENT '数据期间',
  `data_content` JSON NOT NULL COMMENT '数据内容JSON',
  `external_id` VARCHAR(100) DEFAULT NULL COMMENT '外部系统ID',
  `collected_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '采集时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_target_source_period` (`target_id`, `data_source`, `data_period`),
  KEY `idx_data_type` (`data_type`),
  KEY `idx_external_id` (`external_id`),
  KEY `idx_collected_at` (`collected_at`),
  CONSTRAINT `fk_business_data_target` FOREIGN KEY (`target_id`) REFERENCES `audit_targets` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='业务数据表';

-- =====================================================
-- 3. 审计计划与项目模块表
-- =====================================================

-- -----------------------------------------------------
-- audit_plans - 年度审计计划表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `audit_plans`;
CREATE TABLE `audit_plans` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `plan_year` INT NOT NULL COMMENT '计划年度',
  `title` VARCHAR(200) NOT NULL COMMENT '计划标题',
  `description` TEXT DEFAULT NULL COMMENT '计划描述',
  `status` VARCHAR(20) NOT NULL DEFAULT 'draft' COMMENT '状态(草稿/已发布/执行中/已完成)',
  `total_projects` INT NOT NULL DEFAULT 0 COMMENT '项目总数',
  `created_by` BIGINT NOT NULL COMMENT '创建人ID',
  `approved_by` BIGINT DEFAULT NULL COMMENT '审批人ID',
  `approved_at` DATETIME DEFAULT NULL COMMENT '审批时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME DEFAULT NULL COMMENT '删除时间(软删除)',
  PRIMARY KEY (`id`),
  KEY `idx_plan_year` (`plan_year`),
  KEY `idx_status` (`status`),
  KEY `idx_created_by` (`created_by`),
  KEY `idx_deleted_at` (`deleted_at`),
  CONSTRAINT `fk_audit_plans_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_audit_plans_approved_by` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='年度审计计划表';

-- -----------------------------------------------------
-- audit_projects - 审计项目表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `audit_projects`;
CREATE TABLE `audit_projects` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `plan_id` BIGINT NOT NULL COMMENT '审计计划ID',
  `target_id` BIGINT NOT NULL COMMENT '审计对象ID',
  `title` VARCHAR(200) NOT NULL COMMENT '项目标题',
  `description` TEXT DEFAULT NULL COMMENT '项目描述',
  `project_type` VARCHAR(50) NOT NULL COMMENT '项目类型',
  `risk_level` VARCHAR(20) NOT NULL COMMENT '风险等级',
  `risk_score` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '风险评分',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态(待开始/进行中/已完成/已取消)',
  `start_date` DATE DEFAULT NULL COMMENT '开始日期',
  `end_date` DATE DEFAULT NULL COMMENT '结束日期',
  `actual_start` DATE DEFAULT NULL COMMENT '实际开始日期',
  `actual_end` DATE DEFAULT NULL COMMENT '实际结束日期',
  `created_by` BIGINT NOT NULL COMMENT '创建人ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME DEFAULT NULL COMMENT '删除时间(软删除)',
  PRIMARY KEY (`id`),
  KEY `idx_plan_id` (`plan_id`),
  KEY `idx_target_id` (`target_id`),
  KEY `idx_status` (`status`),
  KEY `idx_risk_level` (`risk_level`),
  KEY `idx_deleted_at` (`deleted_at`),
  KEY `idx_start_date` (`start_date`),
  CONSTRAINT `fk_audit_projects_plan` FOREIGN KEY (`plan_id`) REFERENCES `audit_plans` (`id`),
  CONSTRAINT `fk_audit_projects_target` FOREIGN KEY (`target_id`) REFERENCES `audit_targets` (`id`),
  CONSTRAINT `fk_audit_projects_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审计项目表';

-- -----------------------------------------------------
-- auditor_assignments - 审计员分配表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `auditor_assignments`;
CREATE TABLE `auditor_assignments` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `project_id` BIGINT NOT NULL COMMENT '项目ID',
  `auditor_id` BIGINT NOT NULL COMMENT '审计员ID',
  `role` VARCHAR(20) NOT NULL DEFAULT 'member' COMMENT '角色(组长/成员)',
  `workload` INT NOT NULL DEFAULT 100 COMMENT '工作量分配(%)',
  `assigned_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '分配时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_project_auditor` (`project_id`, `auditor_id`),
  KEY `idx_project_id` (`project_id`),
  KEY `idx_auditor_id` (`auditor_id`),
  KEY `idx_role` (`role`),
  CONSTRAINT `fk_auditor_assignments_project` FOREIGN KEY (`project_id`) REFERENCES `audit_projects` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_auditor_assignments_auditor` FOREIGN KEY (`auditor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审计员分配表';

-- =====================================================
-- 4. 审计发现与问题清单模块表
-- =====================================================

-- -----------------------------------------------------
-- evidence_files - 证据文件表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `evidence_files`;
CREATE TABLE `evidence_files` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `project_id` BIGINT NOT NULL COMMENT '项目ID',
  `finding_id` BIGINT DEFAULT NULL COMMENT '关联发现ID',
  `file_name` VARCHAR(255) NOT NULL COMMENT '文件名',
  `original_name` VARCHAR(255) NOT NULL COMMENT '原始文件名',
  `file_path` VARCHAR(500) NOT NULL COMMENT '文件存储路径',
  `file_size` BIGINT NOT NULL DEFAULT 0 COMMENT '文件大小(字节)',
  `file_type` VARCHAR(50) NOT NULL COMMENT '文件类型',
  `file_hash` VARCHAR(64) DEFAULT NULL COMMENT '文件哈希(MD5)',
  `format_valid` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '格式是否有效',
  `validation_result` JSON DEFAULT NULL COMMENT '校验结果',
  `uploaded_by` BIGINT NOT NULL COMMENT '上传人ID',
  `uploaded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME DEFAULT NULL COMMENT '删除时间(软删除)',
  PRIMARY KEY (`id`),
  KEY `idx_project_id` (`project_id`),
  KEY `idx_finding_id` (`finding_id`),
  KEY `idx_uploaded_by` (`uploaded_by`),
  KEY `idx_uploaded_at` (`uploaded_at`),
  KEY `idx_file_hash` (`file_hash`),
  KEY `idx_deleted_at` (`deleted_at`),
  CONSTRAINT `fk_evidence_files_project` FOREIGN KEY (`project_id`) REFERENCES `audit_projects` (`id`),
  CONSTRAINT `fk_evidence_files_uploaded_by` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='证据文件表';

-- -----------------------------------------------------
-- audit_findings - 审计发现表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `audit_findings`;
CREATE TABLE `audit_findings` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `project_id` BIGINT NOT NULL COMMENT '项目ID',
  `title` VARCHAR(200) NOT NULL COMMENT '发现标题',
  `description` TEXT NOT NULL COMMENT '发现描述',
  `risk_level` VARCHAR(20) NOT NULL COMMENT '风险等级(高/中/低)',
  `category` VARCHAR(50) NOT NULL COMMENT '分类(合规/财务/运营等)',
  `audit_criteria` TEXT DEFAULT NULL COMMENT '审计依据',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending_confirm' COMMENT '状态',
  `discovered_by` BIGINT NOT NULL COMMENT '发现人ID',
  `discovered_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发现时间',
  `auto_classified` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否自动分类',
  `classification_rule` VARCHAR(100) DEFAULT NULL COMMENT '分类规则',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME DEFAULT NULL COMMENT '删除时间(软删除)',
  PRIMARY KEY (`id`),
  KEY `idx_project_id` (`project_id`),
  KEY `idx_risk_level` (`risk_level`),
  KEY `idx_status` (`status`),
  KEY `idx_category` (`category`),
  KEY `idx_discovered_by` (`discovered_by`),
  KEY `idx_discovered_at` (`discovered_at`),
  KEY `idx_deleted_at` (`deleted_at`),
  CONSTRAINT `fk_audit_findings_project` FOREIGN KEY (`project_id`) REFERENCES `audit_projects` (`id`),
  CONSTRAINT `fk_audit_findings_discovered_by` FOREIGN KEY (`discovered_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审计发现表';

-- -----------------------------------------------------
-- issue_lists - 问题清单表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `issue_lists`;
CREATE TABLE `issue_lists` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `finding_id` BIGINT NOT NULL COMMENT '发现ID',
  `issue_no` VARCHAR(50) NOT NULL COMMENT '问题编号',
  `description` TEXT NOT NULL COMMENT '问题描述',
  `responsible_department` VARCHAR(100) NOT NULL COMMENT '责任部门',
  `responsible_person` VARCHAR(50) NOT NULL COMMENT '责任人',
  `deadline` DATE NOT NULL COMMENT '整改期限',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_finding_id` (`finding_id`),
  KEY `idx_status` (`status`),
  KEY `idx_deadline` (`deadline`),
  KEY `idx_responsible_department` (`responsible_department`),
  KEY `idx_issue_no` (`issue_no`),
  CONSTRAINT `fk_issue_lists_finding` FOREIGN KEY (`finding_id`) REFERENCES `audit_findings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='问题清单表';

-- =====================================================
-- 5. 整改跟踪模块表
-- =====================================================

-- -----------------------------------------------------
-- confirmations - 确认流程表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `confirmations`;
CREATE TABLE `confirmations` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `finding_id` BIGINT NOT NULL COMMENT '发现ID',
  `department` VARCHAR(100) NOT NULL COMMENT '被审计部门',
  `contact_person` VARCHAR(50) NOT NULL COMMENT '联系人',
  `contact_info` VARCHAR(100) DEFAULT NULL COMMENT '联系方式',
  `confirmation_deadline` DATE NOT NULL COMMENT '确认期限',
  `confirmed_by` BIGINT DEFAULT NULL COMMENT '确认人ID',
  `confirmed_at` DATETIME DEFAULT NULL COMMENT '确认时间',
  `confirmation_opinion` TEXT DEFAULT NULL COMMENT '确认意见',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_finding_id` (`finding_id`),
  KEY `idx_status` (`status`),
  KEY `idx_confirmation_deadline` (`confirmation_deadline`),
  KEY `idx_department` (`department`),
  CONSTRAINT `fk_confirmations_finding` FOREIGN KEY (`finding_id`) REFERENCES `audit_findings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_confirmations_confirmed_by` FOREIGN KEY (`confirmed_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='确认流程表';

-- -----------------------------------------------------
-- rectification_plans - 整改计划表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `rectification_plans`;
CREATE TABLE `rectification_plans` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `finding_id` BIGINT NOT NULL COMMENT '发现ID',
  `plan_content` TEXT NOT NULL COMMENT '整改计划内容',
  `expected_effect` TEXT NOT NULL COMMENT '期望效果',
  `start_date` DATE NOT NULL COMMENT '开始日期',
  `deadline` DATE NOT NULL COMMENT '整改期限',
  `actual_effect` TEXT DEFAULT NULL COMMENT '实际效果',
  `actual_completion_date` DATE DEFAULT NULL COMMENT '实际完成日期',
  `submitted_by` BIGINT NOT NULL COMMENT '提交人ID',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending_review' COMMENT '状态',
  `deadline_comparison` JSON DEFAULT NULL COMMENT '期限对比结果',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_finding_id` (`finding_id`),
  KEY `idx_status` (`status`),
  KEY `idx_deadline` (`deadline`),
  KEY `idx_submitted_by` (`submitted_by`),
  CONSTRAINT `fk_rectification_plans_finding` FOREIGN KEY (`finding_id`) REFERENCES `audit_findings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_rectification_plans_submitted_by` FOREIGN KEY (`submitted_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='整改计划表';

-- -----------------------------------------------------
-- tracking_tasks - 整改跟踪任务表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `tracking_tasks`;
CREATE TABLE `tracking_tasks` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `rectification_id` BIGINT NOT NULL COMMENT '整改计划ID',
  `task_name` VARCHAR(200) NOT NULL COMMENT '任务名称',
  `description` TEXT DEFAULT NULL COMMENT '任务描述',
  `deadline` DATE NOT NULL COMMENT '截止日期',
  `assigned_to` BIGINT NOT NULL COMMENT '负责人ID',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态',
  `is_overdue` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否超期',
  `escalated` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已升级',
  `escalated_at` DATETIME DEFAULT NULL COMMENT '升级时间',
  `escalated_to` BIGINT DEFAULT NULL COMMENT '升级至上级ID',
  `completed_at` DATETIME DEFAULT NULL COMMENT '完成时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_rectification_id` (`rectification_id`),
  KEY `idx_overdue_escalated` (`is_overdue`, `escalated`),
  KEY `idx_deadline` (`deadline`),
  KEY `idx_assigned_to` (`assigned_to`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_tracking_tasks_rectification` FOREIGN KEY (`rectification_id`) REFERENCES `rectification_plans` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_tracking_tasks_assigned_to` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_tracking_tasks_escalated_to` FOREIGN KEY (`escalated_to`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='整改跟踪任务表';

-- =====================================================
-- 6. 报表与日志模块表
-- =====================================================

-- -----------------------------------------------------
-- audit_reports - 审计报告表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `audit_reports`;
CREATE TABLE `audit_reports` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `report_type` VARCHAR(20) NOT NULL DEFAULT 'monthly' COMMENT '报告类型',
  `report_period` VARCHAR(20) NOT NULL COMMENT '报告期间',
  `title` VARCHAR(200) NOT NULL COMMENT '报告标题',
  `summary` TEXT DEFAULT NULL COMMENT '报告摘要',
  `statistics_data` JSON NOT NULL COMMENT '统计数据',
  `charts_data` JSON DEFAULT NULL COMMENT '图表数据',
  `pdf_path` VARCHAR(500) DEFAULT NULL COMMENT 'PDF文件路径',
  `excel_path` VARCHAR(500) DEFAULT NULL COMMENT 'Excel文件路径',
  `generated_by` BIGINT NOT NULL COMMENT '生成人ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME DEFAULT NULL COMMENT '删除时间(软删除)',
  PRIMARY KEY (`id`),
  KEY `idx_report_type_period` (`report_type`, `report_period`),
  KEY `idx_generated_by` (`generated_by`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_deleted_at` (`deleted_at`),
  CONSTRAINT `fk_audit_reports_generated_by` FOREIGN KEY (`generated_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审计报告表';

-- -----------------------------------------------------
-- notifications - 通知表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` BIGINT NOT NULL COMMENT '接收用户ID',
  `type` VARCHAR(50) NOT NULL COMMENT '通知类型',
  `title` VARCHAR(200) NOT NULL COMMENT '通知标题',
  `content` TEXT NOT NULL COMMENT '通知内容',
  `related_type` VARCHAR(50) DEFAULT NULL COMMENT '关联类型',
  `related_id` BIGINT DEFAULT NULL COMMENT '关联ID',
  `is_read` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已读',
  `read_at` DATETIME DEFAULT NULL COMMENT '阅读时间',
  `channel` VARCHAR(20) NOT NULL DEFAULT 'system' COMMENT '通知渠道',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_is_read` (`user_id`, `is_read`),
  KEY `idx_type` (`type`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_related` (`related_type`, `related_id`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通知表';

-- -----------------------------------------------------
-- operation_logs - 操作日志表
-- -----------------------------------------------------
DROP TABLE IF EXISTS `operation_logs`;
CREATE TABLE `operation_logs` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` BIGINT DEFAULT NULL COMMENT '操作用户ID',
  `username` VARCHAR(50) DEFAULT NULL COMMENT '用户名',
  `operation` VARCHAR(100) NOT NULL COMMENT '操作类型',
  `resource_type` VARCHAR(50) NOT NULL COMMENT '资源类型',
  `resource_id` BIGINT DEFAULT NULL COMMENT '资源ID',
  `request_method` VARCHAR(10) NOT NULL COMMENT '请求方法',
  `request_path` VARCHAR(500) NOT NULL COMMENT '请求路径',
  `request_params` JSON DEFAULT NULL COMMENT '请求参数',
  `response_status` INT NOT NULL COMMENT '响应状态',
  `ip_address` VARCHAR(45) DEFAULT NULL COMMENT 'IP地址',
  `user_agent` VARCHAR(500) DEFAULT NULL COMMENT '用户代理',
  `duration` INT NOT NULL DEFAULT 0 COMMENT '执行时长(ms)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_created` (`user_id`, `created_at`),
  KEY `idx_resource` (`resource_type`, `resource_id`),
  KEY `idx_operation` (`operation`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_ip_address` (`ip_address`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='操作日志表';

-- =====================================================
-- 二、初始数据插入
-- =====================================================

-- -----------------------------------------------------
-- 1. 插入默认角色
-- -----------------------------------------------------
INSERT INTO `roles` (`id`, `name`, `code`, `description`, `is_active`) VALUES
(1, '超级管理员', 'super_admin', '系统超级管理员，拥有所有权限', 1),
(2, '审计主管', 'audit_manager', '审计部门主管，负责审计计划和项目管理', 1),
(3, '审计员', 'auditor', '普通审计员，负责执行审计任务', 1),
(4, '被审计部门联系人', 'auditee_contact', '被审计部门的联系人，负责确认和整改工作', 1);

-- -----------------------------------------------------
-- 2. 插入默认权限数据
-- -----------------------------------------------------
INSERT INTO `permissions` (`name`, `code`, `resource`, `action`, `description`) VALUES
-- 用户管理权限
('查看用户列表', 'user:view', 'user', 'view', '查看用户列表'),
('创建用户', 'user:create', 'user', 'create', '创建新用户'),
('编辑用户', 'user:edit', 'user', 'edit', '编辑用户信息'),
('删除用户', 'user:delete', 'user', 'delete', '删除用户'),
('分配用户角色', 'user:assign_role', 'user', 'assign_role', '为用户分配角色'),

-- 角色管理权限
('查看角色列表', 'role:view', 'role', 'view', '查看角色列表'),
('创建角色', 'role:create', 'role', 'create', '创建新角色'),
('编辑角色', 'role:edit', 'role', 'edit', '编辑角色信息'),
('删除角色', 'role:delete', 'role', 'delete', '删除角色'),
('分配角色权限', 'role:assign_perm', 'role', 'assign_perm', '为角色分配权限'),

-- 权限管理权限
('查看权限列表', 'permission:view', 'permission', 'view', '查看权限列表'),

-- 审计对象管理权限
('查看审计对象', 'audit_target:view', 'audit_target', 'view', '查看审计对象列表'),
('创建审计对象', 'audit_target:create', 'audit_target', 'create', '创建审计对象'),
('编辑审计对象', 'audit_target:edit', 'audit_target', 'edit', '编辑审计对象'),
('删除审计对象', 'audit_target:delete', 'audit_target', 'delete', '删除审计对象'),

-- 风险模型管理权限
('查看风险模型', 'risk_model:view', 'risk_model', 'view', '查看风险模型列表'),
('创建风险模型', 'risk_model:create', 'risk_model', 'create', '创建风险模型'),
('编辑风险模型', 'risk_model:edit', 'risk_model', 'edit', '编辑风险模型'),
('删除风险模型', 'risk_model:delete', 'risk_model', 'delete', '删除风险模型'),
('启用风险模型', 'risk_model:activate', 'risk_model', 'activate', '启用风险模型'),

-- 风险评分权限
('查看风险评分', 'risk_score:view', 'risk_score', 'view', '查看风险评分结果'),
('执行风险评估', 'risk_score:calculate', 'risk_score', 'calculate', '执行风险评估计算'),

-- 业务数据权限
('查看业务数据', 'business_data:view', 'business_data', 'view', '查看业务数据'),
('导入业务数据', 'business_data:import', 'business_data', 'import', '导入业务数据'),
('删除业务数据', 'business_data:delete', 'business_data', 'delete', '删除业务数据'),

-- 审计计划管理权限
('查看审计计划', 'audit_plan:view', 'audit_plan', 'view', '查看审计计划列表'),
('创建审计计划', 'audit_plan:create', 'audit_plan', 'create', '创建审计计划'),
('编辑审计计划', 'audit_plan:edit', 'audit_plan', 'edit', '编辑审计计划'),
('删除审计计划', 'audit_plan:delete', 'audit_plan', 'delete', '删除审计计划'),
('审批审计计划', 'audit_plan:approve', 'audit_plan', 'approve', '审批审计计划'),
('发布审计计划', 'audit_plan:publish', 'audit_plan', 'publish', '发布审计计划'),

-- 审计项目管理权限
('查看审计项目', 'audit_project:view', 'audit_project', 'view', '查看审计项目列表'),
('创建审计项目', 'audit_project:create', 'audit_project', 'create', '创建审计项目'),
('编辑审计项目', 'audit_project:edit', 'audit_project', 'edit', '编辑审计项目'),
('删除审计项目', 'audit_project:delete', 'audit_project', 'delete', '删除审计项目'),
('分配审计员', 'audit_project:assign', 'audit_project', 'assign', '分配审计员'),
('更新项目状态', 'audit_project:update_status', 'audit_project', 'update_status', '更新项目状态'),

-- 证据文件管理权限
('上传证据文件', 'evidence:upload', 'evidence', 'upload', '上传证据文件'),
('查看证据文件', 'evidence:view', 'evidence', 'view', '查看证据文件'),
('下载证据文件', 'evidence:download', 'evidence', 'download', '下载证据文件'),
('删除证据文件', 'evidence:delete', 'evidence', 'delete', '删除证据文件'),
('校验证据文件', 'evidence:validate', 'evidence', 'validate', '校验证据文件'),

-- 审计发现管理权限
('查看审计发现', 'finding:view', 'finding', 'view', '查看审计发现列表'),
('创建审计发现', 'finding:create', 'finding', 'create', '创建审计发现'),
('编辑审计发现', 'finding:edit', 'finding', 'edit', '编辑审计发现'),
('删除审计发现', 'finding:delete', 'finding', 'delete', '删除审计发现'),
('审核审计发现', 'finding:review', 'finding', 'review', '审核审计发现'),

-- 问题清单管理权限
('查看问题清单', 'issue:view', 'issue', 'view', '查看问题清单'),
('创建问题清单', 'issue:create', 'issue', 'create', '创建问题清单'),
('编辑问题清单', 'issue:edit', 'issue', 'edit', '编辑问题清单'),
('更新问题状态', 'issue:update_status', 'issue', 'update_status', '更新问题状态'),

-- 确认流程权限
('提交确认', 'confirmation:submit', 'confirmation', 'submit', '提交确认'),
('查看确认', 'confirmation:view', 'confirmation', 'view', '查看确认信息'),
('审核确认', 'confirmation:review', 'confirmation', 'review', '审核确认'),

-- 整改计划管理权限
('查看整改计划', 'rectification:view', 'rectification', 'view', '查看整改计划列表'),
('创建整改计划', 'rectification:create', 'rectification', 'create', '创建整改计划'),
('编辑整改计划', 'rectification:edit', 'rectification', 'edit', '编辑整改计划'),
('审核整改计划', 'rectification:review', 'rectification', 'review', '审核整改计划'),
('更新整改状态', 'rectification:update_status', 'rectification', 'update_status', '更新整改状态'),

-- 跟踪任务管理权限
('查看跟踪任务', 'tracking:view', 'tracking', 'view', '查看跟踪任务列表'),
('创建跟踪任务', 'tracking:create', 'tracking', 'create', '创建跟踪任务'),
('编辑跟踪任务', 'tracking:edit', 'tracking', 'edit', '编辑跟踪任务'),
('更新任务状态', 'tracking:update_status', 'tracking', 'update_status', '更新任务状态'),
('升级跟踪任务', 'tracking:escalate', 'tracking', 'escalate', '升级跟踪任务'),

-- 审计报告权限
('查看审计报告', 'report:view', 'report', 'view', '查看审计报告列表'),
('生成审计报告', 'report:generate', 'report', 'generate', '生成审计报告'),
('导出审计报告', 'report:export', 'report', 'export', '导出审计报告'),
('删除审计报告', 'report:delete', 'report', 'delete', '删除审计报告'),

-- 通知管理权限
('查看通知', 'notification:view', 'notification', 'view', '查看通知列表'),
('标记已读', 'notification:mark_read', 'notification', 'mark_read', '标记通知已读'),
('发送通知', 'notification:send', 'notification', 'send', '发送通知'),

-- 操作日志权限
('查看操作日志', 'log:view', 'log', 'view', '查看操作日志'),
('导出操作日志', 'log:export', 'log', 'export', '导出操作日志'),

-- 系统管理权限
('查看系统配置', 'system:view_config', 'system', 'view_config', '查看系统配置'),
('更新系统配置', 'system:update_config', 'system', 'update_config', '更新系统配置'),
('查看系统统计', 'system:view_stats', 'system', 'view_stats', '查看系统统计数据');

-- -----------------------------------------------------
-- 3. 插入角色权限关联
-- -----------------------------------------------------
-- 超级管理员拥有所有权限 (1-76)
INSERT INTO `role_perm` (`role_id`, `perm_id`)
SELECT 1, id FROM permissions;

-- 审计主管权限 (排除用户删除、角色删除、系统配置等)
INSERT INTO `role_perm` (`role_id`, `perm_id`) VALUES
(2, 1), (2, 2), (2, 3), (2, 5),
(2, 6), (2, 7), (2, 8), (2, 10),
(2, 11),
(2, 12), (2, 13), (2, 14), (2, 15),
(2, 16), (2, 17), (2, 18), (2, 19), (2, 20),
(2, 21), (2, 22),
(2, 23), (2, 24), (2, 25),
(2, 26), (2, 27), (2, 28), (2, 29), (2, 30), (2, 31),
(2, 32), (2, 33), (2, 34), (2, 35), (2, 36), (2, 37),
(2, 38), (2, 39), (2, 40), (2, 41), (2, 42),
(2, 43), (2, 44), (2, 45), (2, 46), (2, 47),
(2, 48), (2, 49), (2, 50), (2, 51), (2, 52),
(2, 53), (2, 54), (2, 55), (2, 56),
(2, 57), (2, 58), (2, 59),
(2, 60), (2, 61), (2, 62), (2, 63), (2, 64),
(2, 65), (2, 66), (2, 67), (2, 68), (2, 69),
(2, 70), (2, 71), (2, 72), (2, 73),
(2, 74), (2, 75),
(2, 77);

-- 审计员权限
INSERT INTO `role_perm` (`role_id`, `perm_id`) VALUES
(3, 1),
(3, 6),
(3, 11),
(3, 12),
(3, 16), (3, 21),
(3, 23),
(3, 26),
(3, 32),
(3, 38), (3, 39), (3, 40), (3, 41), (3, 42),
(3, 43), (3, 44), (3, 45),
(3, 48), (3, 49), (3, 50),
(3, 53), (3, 54),
(3, 57), (3, 58),
(3, 60), (3, 61),
(3, 65), (3, 66), (3, 67),
(3, 70), (3, 71),
(3, 74),
(3, 77);

-- 被审计部门联系人权限
INSERT INTO `role_perm` (`role_id`, `perm_id`) VALUES
(4, 12),
(4, 32),
(4, 43), (4, 44),
(4, 48), (4, 53),
(4, 57), (4, 58),
(4, 60), (4, 61),
(4, 65), (4, 66),
(4, 70),
(4, 74);

-- -----------------------------------------------------
-- 4. 插入默认超级管理员用户 (admin/admin123)
-- 密码使用 BCrypt 加密: admin123
-- -----------------------------------------------------
INSERT INTO `users` (`id`, `username`, `email`, `password`, `real_name`, `department`, `position`, `phone`, `is_active`) VALUES
(1, 'admin', 'admin@audit-system.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '系统管理员', '信息技术部', '系统管理员', '13800138000', 1);

-- 为超级管理员分配角色
INSERT INTO `user_roles` (`user_id`, `role_id`) VALUES (1, 1);

-- -----------------------------------------------------
-- 5. 插入默认风险模型配置
-- -----------------------------------------------------
INSERT INTO `risk_models` (`id`, `name`, `code`, `description`, `weight_config`, `scoring_rules`, `risk_thresholds`, `is_active`, `version`, `created_by`) VALUES
(1, '通用风险评估模型', 'general_risk_v1', '适用于各类型审计对象的通用风险评估模型',
'{
  "financial_risk": 0.35,
  "compliance_risk": 0.25,
  "operational_risk": 0.20,
  "strategic_risk": 0.10,
  "reputation_risk": 0.10
}',
'{
  "financial_risk": {
    "rules": [
      {"condition": "asset_liability_ratio > 0.8", "score": 90},
      {"condition": "asset_liability_ratio > 0.6", "score": 70},
      {"condition": "asset_liability_ratio > 0.4", "score": 40},
      {"condition": "asset_liability_ratio <= 0.4", "score": 20}
    ]
  },
  "compliance_risk": {
    "rules": [
      {"condition": "violation_count > 5", "score": 90},
      {"condition": "violation_count > 3", "score": 70},
      {"condition": "violation_count > 0", "score": 40},
      {"condition": "violation_count = 0", "score": 10}
    ]
  },
  "operational_risk": {
    "rules": [
      {"condition": "process_exception_rate > 0.1", "score": 85},
      {"condition": "process_exception_rate > 0.05", "score": 65},
      {"condition": "process_exception_rate > 0.02", "score": 35},
      {"condition": "process_exception_rate <= 0.02", "score": 15}
    ]
  },
  "strategic_risk": {
    "rules": [
      {"condition": "strategy_deviation > 0.3", "score": 80},
      {"condition": "strategy_deviation > 0.15", "score": 60},
      {"condition": "strategy_deviation > 0.05", "score": 30},
      {"condition": "strategy_deviation <= 0.05", "score": 10}
    ]
  },
  "reputation_risk": {
    "rules": [
      {"condition": "negative_news_count > 3", "score": 90},
      {"condition": "negative_news_count > 1", "score": 60},
      {"condition": "negative_news_count = 1", "score": 30},
      {"condition": "negative_news_count = 0", "score": 10}
    ]
  }
}',
'{
  "high": {"min": 70, "max": 100, "color": "#FF4D4F", "description": "高风险，需要立即采取措施"},
  "medium": {"min": 40, "max": 69, "color": "#FAAD14", "description": "中风险，需要重点关注"},
  "low": {"min": 0, "max": 39, "color": "#52C41A", "description": "低风险，常规监控"}
}',
1, 1, 1),

(2, '财务专项风险评估模型', 'financial_risk_v1', '专门针对财务领域的风险评估模型',
'{
  "liquidity_risk": 0.30,
  "credit_risk": 0.25,
  "market_risk": 0.20,
  "operational_finance_risk": 0.15,
  "capital_risk": 0.10
}',
'{
  "liquidity_risk": {
    "rules": [
      {"condition": "current_ratio < 1.0", "score": 90},
      {"condition": "current_ratio < 1.5", "score": 70},
      {"condition": "current_ratio < 2.0", "score": 40},
      {"condition": "current_ratio >= 2.0", "score": 20}
    ]
  },
  "credit_risk": {
    "rules": [
      {"condition": "bad_debt_ratio > 0.05", "score": 90},
      {"condition": "bad_debt_ratio > 0.03", "score": 70},
      {"condition": "bad_debt_ratio > 0.01", "score": 40},
      {"condition": "bad_debt_ratio <= 0.01", "score": 15}
    ]
  }
}',
'{
  "high": {"min": 70, "max": 100, "color": "#FF4D4F", "description": "高风险"},
  "medium": {"min": 40, "max": 69, "color": "#FAAD14", "description": "中风险"},
  "low": {"min": 0, "max": 39, "color": "#52C41A", "description": "低风险"}
}',
1, 1, 1);

-- -----------------------------------------------------
-- 6. 插入示例审计对象数据
-- -----------------------------------------------------
INSERT INTO `audit_targets` (`id`, `name`, `code`, `type`, `department`, `manager`, `manager_contact`, `description`, `is_active`) VALUES
(1, '财务部', 'FIN-001', 'department', '财务部', '张三', 'zhangsan@company.com', '公司财务管理部门，负责财务核算、资金管理、财务报表编制等工作', 1),
(2, '采购部', 'PUR-001', 'department', '采购部', '李四', 'lisi@company.com', '公司采购管理部门，负责供应商管理、采购招标、合同签订等工作', 1),
(3, '销售部', 'SAL-001', 'department', '销售部', '王五', 'wangwu@company.com', '公司销售管理部门，负责市场拓展、客户管理、销售合同执行等工作', 1),
(4, '人力资源部', 'HR-001', 'department', '人力资源部', '赵六', 'zhaoliu@company.com', '公司人力资源管理部门，负责招聘、培训、绩效管理、薪酬福利等工作', 1),
(5, '信息技术部', 'IT-001', 'department', '信息技术部', '钱七', 'qianqi@company.com', '公司信息技术管理部门，负责系统开发、运维、信息安全等工作', 1),
(6, '北京子公司', 'SUB-BJ-001', 'subsidiary', '北京子公司', '孙八', 'sunba@company.com', '公司位于北京的全资子公司，主要负责华北区域业务', 1),
(7, '上海子公司', 'SUB-SH-001', 'subsidiary', '上海子公司', '周九', 'zhoujiu@company.com', '公司位于上海的全资子公司，主要负责华东区域业务', 1),
(8, 'ERP系统升级项目', 'PROJ-ERP-001', 'project', '信息技术部', '钱七', 'qianqi@company.com', 'ERP系统升级改造项目，总预算500万元，周期12个月', 1),
(9, '2024年度营销活动', 'PROJ-MKT-001', 'project', '销售部', '王五', 'wangwu@company.com', '2024年度市场营销推广活动，预算200万元', 1),
(10, '新建办公楼项目', 'PROJ-CON-001', 'project', '行政部', '吴十', 'wushi@company.com', '公司新建办公楼工程项目，总投资2亿元，周期24个月', 1);

-- -----------------------------------------------------
-- 7. 插入示例风险评分数据
-- -----------------------------------------------------
INSERT INTO `risk_scores` (`target_id`, `model_id`, `period_type`, `period_value`, `total_score`, `risk_level`, `detail_scores`) VALUES
(1, 1, 'year', '2024', 35.50, 'low', '{"financial_risk": 30, "compliance_risk": 25, "operational_risk": 40, "strategic_risk": 35, "reputation_risk": 20}'),
(2, 1, 'year', '2024', 65.75, 'medium', '{"financial_risk": 70, "compliance_risk": 60, "operational_risk": 65, "strategic_risk": 55, "reputation_risk": 40}'),
(3, 1, 'year', '2024', 45.25, 'medium', '{"financial_risk": 40, "compliance_risk": 50, "operational_risk": 45, "strategic_risk": 40, "reputation_risk": 35}'),
(4, 1, 'year', '2024', 28.00, 'low', '{"financial_risk": 25, "compliance_risk": 20, "operational_risk": 30, "strategic_risk": 25, "reputation_risk": 15}'),
(5, 1, 'year', '2024', 52.50, 'medium', '{"financial_risk": 45, "compliance_risk": 55, "operational_risk": 60, "strategic_risk": 45, "reputation_risk": 30}'),
(6, 1, 'year', '2024', 78.25, 'high', '{"financial_risk": 85, "compliance_risk": 75, "operational_risk": 70, "strategic_risk": 80, "reputation_risk": 65}'),
(7, 1, 'year', '2024', 58.00, 'medium', '{"financial_risk": 55, "compliance_risk": 60, "operational_risk": 55, "strategic_risk": 50, "reputation_risk": 45}'),
(8, 2, 'year', '2024', 42.00, 'medium', '{"liquidity_risk": 40, "credit_risk": 45, "market_risk": 35, "operational_finance_risk": 50, "capital_risk": 30}');

-- =====================================================
-- 三、额外索引优化
-- =====================================================

-- 复合索引优化 - 针对常用查询场景
CREATE INDEX idx_users_active_dept ON users(is_active, department);
CREATE INDEX idx_audit_targets_active_type ON audit_targets(is_active, type);
CREATE INDEX idx_risk_scores_target_model ON risk_scores(target_id, model_id);
CREATE INDEX idx_audit_projects_plan_status ON audit_projects(plan_id, status);
CREATE INDEX idx_audit_projects_target_status ON audit_projects(target_id, status);
CREATE INDEX idx_audit_findings_project_risk ON audit_findings(project_id, risk_level);
CREATE INDEX idx_audit_findings_project_status ON audit_findings(project_id, status);
CREATE INDEX idx_issue_lists_finding_status ON issue_lists(finding_id, status);
CREATE INDEX idx_rectification_plans_finding_status ON rectification_plans(finding_id, status);
CREATE INDEX idx_tracking_tasks_assigned_status ON tracking_tasks(assigned_to, status);
CREATE INDEX idx_notifications_user_created ON notifications(user_id, created_at DESC);
CREATE INDEX idx_operation_logs_created_desc ON operation_logs(created_at DESC);
CREATE INDEX idx_audit_reports_type_period ON audit_reports(report_type, report_period DESC);

-- 全文索引优化 - 针对文本搜索字段
CREATE FULLTEXT INDEX ft_audit_targets_name_desc ON audit_targets(name, description);
CREATE FULLTEXT INDEX ft_audit_findings_title_desc ON audit_findings(title, description);
CREATE FULLTEXT INDEX ft_audit_projects_title_desc ON audit_projects(title, description);
CREATE FULLTEXT INDEX ft_issue_lists_description ON issue_lists(description);

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 数据库初始化完成
-- =====================================================
