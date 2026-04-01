import react from "@vitejs/plugin-react-swc";
import * as dotenv from "dotenv";
import path from "path";
import { defineConfig, loadEnv } from "vite";
import svgr from "vite-plugin-svgr";
import tsconfigPaths from "vite-tsconfig-paths";
import {
  API_ROUTES,
  BASENAME,
  PORT,
  PROXY_TARGET,
} from "./src/customization/config-constants";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  const envRuntimeResult = dotenv.config({
    path: path.resolve(__dirname, "../../.env"),
  });

  const envRuntime = envRuntimeResult.parsed || {};

  const runtimeValue = (
    qauliumKey: string,
    legacyKey: string,
    fallback: string | number | boolean,
  ) => envRuntime[qauliumKey] ?? envRuntime[legacyKey] ?? fallback;

  const apiRoutes = API_ROUTES || ["^/api/v1/", "^/api/v2/", "/health"];

  const target =
    env.VITE_PROXY_TARGET || PROXY_TARGET || "http://localhost:7860";

  const port = Number(env.VITE_PORT) || PORT || 3000;

  const proxyTargets = apiRoutes.reduce((proxyObj, route) => {
    proxyObj[route] = {
      target: target,
      changeOrigin: true,
      secure: false,
      ws: true,
    };
    return proxyObj;
  }, {});

  return {
    base: BASENAME || "",
    build: {
      outDir: "build",
    },
    define: {
      "import.meta.env.BACKEND_URL": JSON.stringify(
        runtimeValue(
          "QAULIUM_BACKEND_URL",
          "BACKEND_URL",
          "http://localhost:7860",
        ),
      ),
      "import.meta.env.ACCESS_TOKEN_EXPIRE_SECONDS": JSON.stringify(
        runtimeValue(
          "QAULIUM_ACCESS_TOKEN_EXPIRE_SECONDS",
          "ACCESS_TOKEN_EXPIRE_SECONDS",
          60,
        ),
      ),
      "import.meta.env.CI": JSON.stringify(
        runtimeValue("QAULIUM_CI", "CI", false),
      ),
      "import.meta.env.QAULIUM_AUTO_LOGIN": JSON.stringify(
        runtimeValue("QAULIUM_AUTO_LOGIN", "LANGFLOW_AUTO_LOGIN", true),
      ),
      "import.meta.env.LANGFLOW_AUTO_LOGIN": JSON.stringify(
        runtimeValue("QAULIUM_AUTO_LOGIN", "LANGFLOW_AUTO_LOGIN", true),
      ),
      "import.meta.env.QAULIUM_MCP_COMPOSER_ENABLED": JSON.stringify(
        runtimeValue(
          "QAULIUM_MCP_COMPOSER_ENABLED",
          "LANGFLOW_MCP_COMPOSER_ENABLED",
          "true",
        ),
      ),
      "import.meta.env.LANGFLOW_MCP_COMPOSER_ENABLED": JSON.stringify(
        runtimeValue(
          "QAULIUM_MCP_COMPOSER_ENABLED",
          "LANGFLOW_MCP_COMPOSER_ENABLED",
          "true",
        ),
      ),
    },
    plugins: [react(), svgr(), tsconfigPaths()],
    server: {
      port: port,
      proxy: {
        ...proxyTargets,
      },
    },
  };
});
