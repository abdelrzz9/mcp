import path from 'node:path';

export function validatePath(requestedPath: string, rootDir: string): string {
  const resolved = path.resolve(requestedPath);

  if (!resolved.startsWith(rootDir)) {
    throw new Error(
      `Path traversal denied: "${requestedPath}" resolves outside the allowed root directory "${rootDir}"`,
    );
  }

  return resolved;
}
