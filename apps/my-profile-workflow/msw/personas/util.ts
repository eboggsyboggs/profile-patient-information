import DataSet from '../dataset';
import { operations } from '../handlers';
import { Persona } from './persona';

export const createDefaultPersona = (name: string) =>
  new Persona(
    name,
    operations.map((ops) => ({
      availableDataSets: DataSet[ops.operation] || {},
      dataset: 'default',
      error: undefined,
      operation: ops.operation,
    }))
  );
