const fileMap = new Map<number, File>();

export const fileStore = {
  set(videoId: number, file: File) {
    fileMap.set(videoId, file);
  },
  get(videoId: number): File | undefined {
    return fileMap.get(videoId);
  },
  delete(videoId: number) {
    fileMap.delete(videoId);
  },
  clear() {
    fileMap.clear();
  },
};
