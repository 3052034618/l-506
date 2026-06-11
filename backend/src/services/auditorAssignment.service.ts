import { auditorAssignmentRepository } from '../repositories/AuditorAssignmentRepository';
import { auditProjectRepository } from '../repositories/AuditProjectRepository';
import { AuditorAssignment, AuditorRole } from '../models/AuditorAssignment';
import { ConflictError, NotFoundError, BadRequestError } from '../utils/errors';
import { QueryParams, PaginatedResult } from '../types';
import { logger } from '../utils/logger';

export interface CreateAuditorAssignmentDto {
  projectId: number;
  auditorId: number;
  role?: AuditorRole;
  workload?: number;
}

export interface UpdateAuditorAssignmentDto {
  role?: AuditorRole;
  workload?: number;
}

export interface AuditorAssignmentFilters {
  projectId?: number;
  auditorId?: number;
  role?: AuditorRole;
  assignedAtFrom?: string;
  assignedAtTo?: string;
}

class AuditorAssignmentService {
  async create(dto: CreateAuditorAssignmentDto): Promise<AuditorAssignment> {
    const project = await auditProjectRepository.findById(dto.projectId);
    if (!project) {
      throw new NotFoundError(`Audit project with id ${dto.projectId} not found`, 'AUDIT_PROJECT_NOT_FOUND');
    }

    if (project.status === 'completed') {
      throw new BadRequestError(
        'Cannot assign auditors to a completed project',
        'ASSIGN_TO_COMPLETED_PROJECT'
      );
    }

    const exists = await auditorAssignmentRepository.existsByProjectIdAndAuditorId(
      dto.projectId,
      dto.auditorId
    );
    if (exists) {
      throw new ConflictError(
        `Auditor ${dto.auditorId} is already assigned to project ${dto.projectId}`,
        'AUDITOR_ALREADY_ASSIGNED'
      );
    }

    if (dto.workload !== undefined && (dto.workload < 0 || dto.workload > 100)) {
      throw new BadRequestError('Workload must be between 0 and 100', 'INVALID_WORKLOAD');
    }

    if (dto.role === AuditorRole.LEADER) {
      const existingLeaders = await auditorAssignmentRepository.findByProjectIdAndRole(
        dto.projectId,
        AuditorRole.LEADER
      );
      if (existingLeaders.length > 0) {
        throw new BadRequestError(
          'Project can only have one leader auditor',
          'MULTIPLE_LEADERS_NOT_ALLOWED'
        );
      }
    }

    const assignment = await auditorAssignmentRepository.create({
      projectId: dto.projectId,
      auditorId: dto.auditorId,
      role: dto.role || AuditorRole.MEMBER,
      workload: dto.workload ?? 100,
    });

    logger.info('Auditor assignment created successfully', {
      assignmentId: assignment.id,
      projectId: dto.projectId,
      auditorId: dto.auditorId,
      role: dto.role || AuditorRole.MEMBER,
    });

    return assignment;
  }

  async findAll(params: QueryParams, filters?: AuditorAssignmentFilters): Promise<PaginatedResult<AuditorAssignment>> {
    return auditorAssignmentRepository.paginateWithFilters(params, filters);
  }

  async findById(id: number): Promise<AuditorAssignment> {
    const assignment = await auditorAssignmentRepository.findByIdWithRelations(id);
    if (!assignment) {
      throw new NotFoundError(`Auditor assignment with id ${id} not found`, 'ASSIGNMENT_NOT_FOUND');
    }
    return assignment;
  }

  async update(id: number, dto: UpdateAuditorAssignmentDto): Promise<AuditorAssignment> {
    const existingAssignment = await auditorAssignmentRepository.findByIdOrFail(id);

    if (existingAssignment.project.status === 'completed') {
      throw new BadRequestError(
        'Cannot modify assignment for a completed project',
        'MODIFY_COMPLETED_PROJECT_ASSIGNMENT'
      );
    }

    if (dto.workload !== undefined && (dto.workload < 0 || dto.workload > 100)) {
      throw new BadRequestError('Workload must be between 0 and 100', 'INVALID_WORKLOAD');
    }

    if (dto.role === AuditorRole.LEADER && existingAssignment.role !== AuditorRole.LEADER) {
      const existingLeaders = await auditorAssignmentRepository.findByProjectIdAndRole(
        existingAssignment.projectId,
        AuditorRole.LEADER
      );
      if (existingLeaders.length > 0) {
        throw new BadRequestError(
          'Project can only have one leader auditor',
          'MULTIPLE_LEADERS_NOT_ALLOWED'
        );
      }
    }

    const updatedAssignment = await auditorAssignmentRepository.updateAndReturn(id, dto);

    logger.info('Auditor assignment updated successfully', {
      assignmentId: id,
      updatedFields: Object.keys(dto),
    });

    return this.findById(id);
  }

  async delete(id: number): Promise<void> {
    const assignment = await auditorAssignmentRepository.findByIdOrFail(id);

    if (assignment.project.status === 'completed') {
      throw new BadRequestError(
        'Cannot remove assignment from a completed project',
        'REMOVE_COMPLETED_PROJECT_ASSIGNMENT'
      );
    }

    await auditorAssignmentRepository.delete(id);

    logger.info('Auditor assignment deleted successfully', { assignmentId: id });
  }

  async findByProjectId(projectId: number): Promise<AuditorAssignment[]> {
    return auditorAssignmentRepository.findByProjectId(projectId);
  }

  async findByAuditorId(auditorId: number): Promise<AuditorAssignment[]> {
    return auditorAssignmentRepository.findByAuditorId(auditorId);
  }

  async findByProjectIdAndRole(projectId: number, role: AuditorRole): Promise<AuditorAssignment[]> {
    return auditorAssignmentRepository.findByProjectIdAndRole(projectId, role);
  }

  async findByAuditorIdAndStatus(auditorId: number, projectStatus: string): Promise<AuditorAssignment[]> {
    return auditorAssignmentRepository.findByAuditorIdAndStatus(auditorId, projectStatus);
  }

  async updateRole(id: number, role: AuditorRole): Promise<AuditorAssignment> {
    return this.update(id, { role });
  }

  async updateWorkload(id: number, workload: number): Promise<AuditorAssignment> {
    return this.update(id, { workload });
  }

  async getAuditorWorkload(auditorId: number) {
    const assignments = await auditorAssignmentRepository.findByAuditorId(auditorId);
    const activeAssignments = assignments.filter((a) => 
      a.project.status === 'in_progress' || a.project.status === 'pending'
    );

    const totalWorkload = activeAssignments.reduce((sum, a) => sum + a.workload, 0);
    const activeProjects = activeAssignments.length;

    return {
      auditorId,
      totalAssignments: assignments.length,
      activeProjects,
      totalWorkload,
      workloadStatus: totalWorkload > 100 ? 'overloaded' : totalWorkload > 80 ? 'busy' : 'normal',
      assignments,
    };
  }

  async getProjectAuditors(projectId: number) {
    const assignments = await auditorAssignmentRepository.findByProjectId(projectId);
    
    return {
      projectId,
      totalAuditors: assignments.length,
      leader: assignments.find((a) => a.role === AuditorRole.LEADER),
      members: assignments.filter((a) => a.role === AuditorRole.MEMBER),
      assignments,
    };
  }
}

export const auditorAssignmentService = new AuditorAssignmentService();

export default AuditorAssignmentService;
