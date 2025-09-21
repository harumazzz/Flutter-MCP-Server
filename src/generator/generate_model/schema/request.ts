export interface Field {
  name: string;
  type: string;
  isRequired: boolean;
  jsonKey?: string | undefined;
}

export type ModelType = 'request' | 'response';

export interface GenerateModelRequest {
  entity: string;
  fields: Array<Field>;
  modelType: Set<ModelType>;
  feature: string;
}
