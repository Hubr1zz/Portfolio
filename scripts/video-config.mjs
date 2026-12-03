// Shared by scripts/encode-video.mjs, scripts/upload-video.mjs and tests/videos.test.mjs. The routing rule is documented under "Videos" in AGENTS.md.
export const localVideoLimitBytes = 10 * 1024 * 1024;
export const r2Bucket = "portfolio";
export const r2PublicBase = "https://pub-30230b5a750a48db8189dfdc8e9b6e27.r2.dev";
// Encoded files too large for the repository wait here (gitignored) until `npm run video:upload`.
export const r2StagingDirectory = ".video-r2";
export const videoKeyPattern = /^[a-z0-9][a-z0-9-]*\.mp4$/;
