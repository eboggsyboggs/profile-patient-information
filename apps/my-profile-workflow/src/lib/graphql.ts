import { DocumentNode, getOperationAST } from 'graphql';

export const getOperationName = (doc: DocumentNode) => {
  const operation = getOperationAST(doc);

  const name = operation?.name;

  return name ? name.value : 'Unknown Operation';
};
