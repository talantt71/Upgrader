const repo = "Upgrader";
const base = process.env.GITHUB_ACTIONS ? `/${repo}` : "";
export default {
  output: "export",
  trailingSlash: true,
  basePath: base,
  env: { NEXT_PUBLIC_BASE_PATH: base },
};
