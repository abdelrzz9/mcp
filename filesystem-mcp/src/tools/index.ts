import { readFileTool } from './read-file.js';
import { writeFileTool } from './write-file.js';
import { appendFileTool } from './append-file.js';
import { listDirectoryTool } from './list-directory.js';
import { createDirectoryTool } from './create-directory.js';
import { deleteFileTool } from './delete-file.js';
import { fileExistsTool } from './file-exists.js';

export const tools = [
  readFileTool,
  writeFileTool,
  appendFileTool,
  listDirectoryTool,
  createDirectoryTool,
  deleteFileTool,
  fileExistsTool,
];
