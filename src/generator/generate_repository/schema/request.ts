export type GenerateOperation = 'read' | 'create' | 'update' | 'delete';

export interface GenerateRepositoryRequest {
  entity: string;
  feature: string;
  operation: Array<GenerateOperation>;
}
