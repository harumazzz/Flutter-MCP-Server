export type GenerateOperation = 'read' | 'create' | 'update' | 'delete';

export interface GenerateBlocRequest {
  entity: string;
  feature: string;
  operation: Set<GenerateOperation>;
}
