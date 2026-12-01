import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Project site: https://cornerstone56.github.io/lean-diet-quiz/
export default defineConfig({
  base: "/lean-diet-quiz/",
  plugins: [react()],
});
