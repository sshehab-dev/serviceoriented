export async function resolveMongoUri(defaultUri: string): Promise<string> {
  if (process.env.USE_IN_MEMORY_DB === 'true') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    return mongod.getUri();
  }
  return process.env.MONGODB_URI || defaultUri;
}
