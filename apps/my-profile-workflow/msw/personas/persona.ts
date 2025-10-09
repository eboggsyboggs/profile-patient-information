import DataSet, { MockGraphQLDataSet } from '../dataset';

export const errorCodes = ['400', '401', '500'] as const;
export type ErrorCode = typeof errorCodes[number] | undefined;
interface OperationConfig {
  operation: string;
  dataset: string;
  error?: ErrorCode;
  message?: string;
  availableDataSets: MockGraphQLDataSet<any>;
}

type DataSetAndError = Omit<OperationConfig, 'availableDataSets' | 'operation'>;
type OverrideFunction = (oldConfig: DataSetAndError) => DataSetAndError;

export class Persona {
  constructor(private _name: string, private _configs: OperationConfig[]) {}

  public get name(): string {
    return this._name;
  }

  public get configs(): OperationConfig[] {
    return this._configs;
  }

  /**
   * Overrides the persona's config and returns a copy of this persona without modyfing the original instance
   */
  public overrideConfig(operation: string, c: DataSetAndError | OverrideFunction) {
    const existingConfig = this._configs.findIndex((conf) => conf.operation === operation);
    let copiedConfigs: OperationConfig[] = [];
    if (existingConfig > -1) {
      copiedConfigs = this._configs.map((conf, idx) => {
        if (idx === existingConfig) {
          const newConfig = typeof c !== 'function' ? c : c(conf);
          return {
            availableDataSets: DataSet[operation] || {},
            dataset: newConfig.dataset,
            error: newConfig.error,
            message: newConfig.message || '',
            operation,
          };
        }
        return { ...conf, availableDataSets: DataSet[conf.operation] || {} };
      });
    }
    return new Persona(this._name, copiedConfigs);
  }

  public toJSON(ignoreEmptyDefaults: boolean = true): string {
    let configs = this._configs;
    if (ignoreEmptyDefaults) {
      configs = configs.filter((conf) => conf.dataset != 'default' || conf.error);
    }
    return JSON.stringify(
      configs.map(({ dataset, error, message, operation }) => ({
        dataset,
        error,
        message,
        operation,
      }))
    );
  }
}
