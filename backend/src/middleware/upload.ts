import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadRoot = path.resolve(process.cwd(), 'public', 'uploads');
fs.mkdirSync(uploadRoot, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadRoot),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

export const upload = multer({ storage });

export function attachPublicPath(req: any, _res: any, next: any) {
  if (req.file) {
    req.filePath = `/public/uploads/${path.basename(req.file.path)}`;
  }
  next();
}


