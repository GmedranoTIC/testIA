
import { H5PContent, H5PMetadata } from '../types';

// Declare JSZip because we load it via CDN
declare const JSZip: any;

export const parseH5PFile = async (file: File): Promise<H5PContent> => {
  const zip = new JSZip();
  const content = await zip.loadAsync(file);
  
  // 1. Read h5p.json (Metadata)
  const h5pJsonFile = content.file('h5p.json');
  if (!h5pJsonFile) throw new Error('Invalid H5P: Missing h5p.json');
  const h5pMetadata: H5PMetadata = JSON.parse(await h5pJsonFile.async('string'));

  // 2. Read content/content.json (The actual interactive data)
  const contentJsonFile = content.file('content/content.json');
  if (!contentJsonFile) throw new Error('Invalid H5P: Missing content/content.json');
  const contentData = JSON.parse(await contentJsonFile.async('string'));

  // 3. Extract assets (Images/Videos/etc.)
  const files: Record<string, string> = {};
  const contentFolder = content.folder('content');
  
  // We'll gather all media files from content folder
  const promises: Promise<void>[] = [];
  content.forEach((relativePath: string, zipEntry: any) => {
    if (!zipEntry.dir && (relativePath.startsWith('content/') || relativePath.includes('images/'))) {
      const p = zipEntry.async('base64').then((base64: string) => {
        const extension = relativePath.split('.').pop()?.toLowerCase();
        let mimeType = 'application/octet-stream';
        if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(extension || '')) {
          mimeType = `image/${extension === 'jpg' ? 'jpeg' : extension}`;
        } else if (['mp4', 'webm'].includes(extension || '')) {
          mimeType = `video/${extension}`;
        } else if (['mp3', 'wav', 'ogg'].includes(extension || '')) {
          mimeType = `audio/${extension}`;
        }
        files[relativePath] = `data:${mimeType};base64,${base64}`;
      });
      promises.push(p);
    }
  });

  await Promise.all(promises);

  return {
    metadata: h5pMetadata,
    contentData,
    files
  };
};
