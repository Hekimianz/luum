// Runtime configuration only. Invalid or missing values keep the panel closed.
export function isStudioPath(path: string | null): path is `/estudio/${string}` {
  const configured = process.env.LUUM_ADMIN_PATH;
  return !!configured && /^\/estudio\/[a-f0-9]{32}$/.test(configured) && path === configured;
}

export const studioPathHeader = "x-luum-studio-path";
