import { NextResponse } from 'next/server';
import { readFile, stat } from 'fs/promises';
import path from 'path';
import { existsSync } from 'fs';

const BUILD_DIR = path.resolve(process.cwd(), 'extension-build');

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await params;
  if (!segments || segments.length === 0) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const safePath = segments.join(path.sep).replace(/\.\./g, '');
  const filePath = path.join(BUILD_DIR, safePath);

  if (!filePath.startsWith(BUILD_DIR) || !existsSync(filePath)) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const ext = path.extname(filePath).toLowerCase();
  const mime: Record<string, string> = {
    '.zip': 'application/zip',
    '.json': 'application/json',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.html': 'text/html',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.ps1': 'text/plain',
    '.bat': 'application/x-msdos-program',
  };

  const buffer = await readFile(filePath);
  const contentType = mime[ext] || 'application/octet-stream';

  const fileName = path.basename(filePath);
  const isDownload = fileName.endsWith('.zip') || fileName.endsWith('.bat') || fileName.endsWith('.ps1');

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': contentType,
      'Content-Length': (await stat(filePath)).size.toString(),
      ...(isDownload ? { 'Content-Disposition': `attachment; filename="${fileName}"` } : {}),
      'Cache-Control': isDownload ? 'no-cache, no-store, must-revalidate' : 'public, max-age=3600',
    },
  });
}
