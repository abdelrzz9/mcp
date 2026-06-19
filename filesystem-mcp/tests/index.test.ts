import { describe, it, expect, vi, beforeEach } from 'vitest';
import fs from 'node:fs/promises';
import path from 'node:path';

vi.mock('node:fs/promises');

const { validatePath } = await import('../src/services/path-validator.js');
const { readFileTool } = await import('../src/tools/read-file.js');
const { writeFileTool } = await import('../src/tools/write-file.js');
const { fileExistsTool } = await import('../src/tools/file-exists.js');
const { listDirectoryTool } = await import('../src/tools/list-directory.js');

const mockConfig = {
  rootDir: '/test/root',
  port: 3000,
  transport: 'stdio' as const,
};

describe('path-validator', () => {
  it('resolves a normal path within rootDir', () => {
    const result = validatePath('/test/root/file.txt', '/test/root');
    expect(result).toBe(path.resolve('/test/root/file.txt'));
  });

  it('resolves a nested path within rootDir', () => {
    const result = validatePath('/test/root/sub/dir/file.txt', '/test/root');
    expect(result).toBe(path.resolve('/test/root/sub/dir/file.txt'));
  });

  it('throws for a path outside rootDir', () => {
    expect(() => validatePath('/etc/passwd', '/test/root')).toThrow('Path traversal denied');
  });

  it('throws for a path traversing upward via ..', () => {
    expect(() => validatePath('/test/root/../etc/passwd', '/test/root')).toThrow('Path traversal denied');
  });
});

describe('read_file tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns file content on success', async () => {
    vi.mocked(fs.access).mockResolvedValue(undefined);
    vi.mocked(fs.readFile).mockResolvedValue('file content');

    const result = await readFileTool.handler({ path: '/test/root/file.txt' }, mockConfig);
    expect(result.content[0].text).toBe('file content');
    expect(result.isError).toBeUndefined();
  });

  it('returns error when file not found', async () => {
    vi.mocked(fs.access).mockRejectedValue(new Error('ENOENT'));

    const result = await readFileTool.handler({ path: '/test/root/missing.txt' }, mockConfig);
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('Error');
  });

  it('returns error for traversal attempt', async () => {
    const result = await readFileTool.handler({ path: '/etc/passwd' }, mockConfig);
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('traversal');
  });
});

describe('write_file tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('writes file content', async () => {
    vi.mocked(fs.writeFile).mockResolvedValue(undefined);

    const result = await writeFileTool.handler(
      { path: '/test/root/file.txt', content: 'hello' },
      mockConfig,
    );
    expect(result.content[0].text).toContain('Successfully wrote');
    expect(fs.writeFile).toHaveBeenCalledWith('/test/root/file.txt', 'hello', 'utf-8');
  });
});

describe('file_exists tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns true when file exists', async () => {
    vi.mocked(fs.access).mockResolvedValue(undefined);

    const result = await fileExistsTool.handler({ path: '/test/root/file.txt' }, mockConfig);
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.exists).toBe(true);
  });

  it('returns false when file does not exist', async () => {
    vi.mocked(fs.access).mockRejectedValue(new Error('ENOENT'));

    const result = await fileExistsTool.handler({ path: '/test/root/nope.txt' }, mockConfig);
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.exists).toBe(false);
  });
});

describe('list_directory tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns directory entries', async () => {
    const mockDirent = (name: string, isDir: boolean) =>
      ({ name, isDirectory: () => isDir, isFile: () => !isDir }) as fs.Dirent;

    vi.mocked(fs.readdir).mockResolvedValue([mockDirent('file1.txt', false), mockDirent('subdir', true)]);
    vi.mocked(fs.stat).mockResolvedValue({ size: 100, mtime: new Date('2024-01-01') } as fs.Stats);

    const result = await listDirectoryTool.handler({ path: '/test/root' }, mockConfig);
    const entries = JSON.parse(result.content[0].text);
    expect(entries).toHaveLength(2);
    expect(entries[0].name).toBe('file1.txt');
    expect(entries[1].isDirectory).toBe(true);
  });
});
