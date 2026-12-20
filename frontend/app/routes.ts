import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/learning-redirect.tsx"),
  route("system/update", "routes/update.tsx"),
  route("learning", "layouts/learning-layout.tsx", [
    index("routes/learning/dashboard.tsx"),
    route("students", "routes/learning/students.tsx"),
    route("materials", "routes/learning/materials.tsx"),
    route("materials/:id", "routes/learning/material-detail.tsx"),
    route("materials/:id/play", "routes/learning/lesson-player.tsx"),
  ]),
] satisfies RouteConfig;
