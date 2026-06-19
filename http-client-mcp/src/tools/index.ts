import { httpGetTool } from './http-get.js';
import { httpPostTool } from './http-post.js';
import { httpPutTool } from './http-put.js';
import { httpPatchTool } from './http-patch.js';
import { httpDeleteTool } from './http-delete.js';
import { downloadFileTool } from './download-file.js';
import { checkStatusTool } from './check-status.js';

export const tools = [
  httpGetTool,
  httpPostTool,
  httpPutTool,
  httpPatchTool,
  httpDeleteTool,
  downloadFileTool,
  checkStatusTool,
];
