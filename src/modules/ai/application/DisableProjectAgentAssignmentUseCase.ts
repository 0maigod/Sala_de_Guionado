import { UpdateProjectAgentAssignmentUseCase } from './UpdateProjectAgentAssignmentUseCase';

export class DisableProjectAgentAssignmentUseCase {
  async execute(params: { assignmentId: string; projectId: string }) {
    const updater = new UpdateProjectAgentAssignmentUseCase();
    return await updater.execute({
      assignmentId: params.assignmentId,
      projectId: params.projectId,
      enabled: false
    });
  }
}
