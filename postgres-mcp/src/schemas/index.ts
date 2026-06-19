import { z } from 'zod';

export const ExecuteQuerySchema = z.object({
  query: z.string().min(1, 'Query must not be empty'),
  params: z.array(z.unknown()).optional(),
  timeout: z.number().int().positive().optional(),
});

export const SelectDataSchema = z.object({
  table: z.string().min(1, 'Table name is required'),
  columns: z.array(z.string().min(1)).optional(),
  where: z.string().optional(),
  params: z.array(z.unknown()).optional(),
  limit: z.number().int().positive().optional(),
  offset: z.number().int().nonnegative().optional(),
});

export const InsertDataSchema = z.object({
  table: z.string().min(1, 'Table name is required'),
  data: z.record(z.string(), z.unknown()),
  returning: z.array(z.string().min(1)).optional(),
});

export const UpdateDataSchema = z.object({
  table: z.string().min(1, 'Table name is required'),
  data: z.record(z.string(), z.unknown()),
  where: z.string().min(1, 'WHERE clause is required'),
  params: z.array(z.unknown()).optional(),
  returning: z.array(z.string().min(1)).optional(),
});

export const DeleteDataSchema = z.object({
  table: z.string().min(1, 'Table name is required'),
  where: z.string().min(1, 'WHERE clause is required'),
  params: z.array(z.unknown()).optional(),
});

export const ListTablesSchema = z.object({
  schema: z.string().optional(),
});

export const DescribeTableSchema = z.object({
  table: z.string().min(1, 'Table name is required'),
  schema: z.string().optional(),
});
