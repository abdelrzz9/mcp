import { z } from 'zod';

export const ReadFileSchema = z.object({
  path: z.string().min(1, 'path is required'),
});

export const WriteFileSchema = z.object({
  path: z.string().min(1, 'path is required'),
  content: z.string(),
});

export const AppendFileSchema = z.object({
  path: z.string().min(1, 'path is required'),
  content: z.string(),
});

export const ListDirectorySchema = z.object({
  path: z.string().min(1, 'path is required'),
});

export const CreateDirectorySchema = z.object({
  path: z.string().min(1, 'path is required'),
});

export const DeleteFileSchema = z.object({
  path: z.string().min(1, 'path is required'),
});

export const FileExistsSchema = z.object({
  path: z.string().min(1, 'path is required'),
});
