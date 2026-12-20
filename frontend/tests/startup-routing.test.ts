import { test } from "node:test";
import assert from "node:assert/strict";
import { Navigate } from "react-router";
import routes from "../app/routes";
import LearningRedirect from "../app/routes/learning-redirect";

test("the root redirects directly to Learning without retaining the demo route", () => {
  const root = routes.find(route => route.index);
  assert.equal(root?.file, "routes/learning-redirect.tsx");
  const redirect = LearningRedirect();
  assert.equal(redirect.type, Navigate);
  assert.equal(redirect.props.to, "/learning");
  assert.equal(redirect.props.replace, true);
  assert.equal(routes.some(route => route.file === "routes/home.tsx"), false);
});

test("Learning dashboard, students, catalog and update routes remain available", () => {
  const learning = routes.find(route => route.path === "learning");
  assert.equal(learning?.file, "layouts/learning-layout.tsx");
  assert.equal(learning?.children?.find(route => route.index)?.file, "routes/learning/dashboard.tsx");
  assert(learning?.children?.some(route => route.path === "students"));
  assert(learning?.children?.some(route => route.path === "materials"));
  assert.equal(routes.find(route => route.path === "system/update")?.file, "routes/update.tsx");
});
