import path from 'node:path';

const backendRoot = path.basename(process.cwd()).toLowerCase() === 'backend'
  ? process.cwd()
  : path.join(process.cwd(), 'backend');

export const uploadsDirectory = path.join(backendRoot, 'uploads');
export const profileUploadsDirectory = path.join(uploadsDirectory, 'profiles');
