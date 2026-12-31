export function projectKey(project: { hostId: string; id: string }): string {
  return `${project.hostId}/${project.id}`;
}
