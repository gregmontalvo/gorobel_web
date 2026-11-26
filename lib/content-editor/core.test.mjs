// Run with: npm test
//
// OUTPUT CONTRACT
// - isEditablePath -> boolean (no side effects)
// - collectTextFields -> ordered { path, value }[] (input untouched)
// - applyOverrides -> merged copy, or the same defaults object when nothing applies;
//   the defaults argument is never mutated; Object.prototype is never written
// - validateChanges -> { ok: true, overrides } with only real, normalized changes,
//   or { ok: false, issues[] } with one issue per bad entry
// - describeField -> { section, group?, label, hint? }
//
// INPUT PARTITIONS
// - path: text leaf | non-text key (id, href, image) | hidden subtree (breadcrumb, schema)
//   | module-specific exclusion (centers.*.address) | malformed ("a..b") | missing
//   | prototype key (__proto__) | through a string ("title.length")
// - stored overrides: valid map | null | array | non-string values
// - change values: equal to original after normalization | changed | blank | over max
//   | non-string | empty original kept empty | request body not an object
// - labels: button object | list of objects | list of strings | meta field
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyOverrides,
  collectTextFields,
  isEditablePath,
  maxLengthFor,
  validateChanges,
} from "./core.ts";
import { describeField } from "./labels.ts";

const page = {
  meta: { title: "Gorobel", description: "Club de entrenamiento" },
  breadcrumb: { home: "Inicio", page: "Qué hacemos" },
  hero: {
    title: "Entrenamos para vivir mejor.",
    image: "/photos/grupo.jpg",
    primary: { label: "Quiero entrenar", href: "/contacto" },
    pillars: ["Salud y hábitos", "Equipos y competición"],
  },
  sections: [
    { id: "barre", name: "Barre", summary: "Fuerza y control.", tags: ["Barre"], image: "/photos/suelo.jpg" },
  ],
  schema: { description: "Para Google" },
  privacyAfter: "",
  founded: 2019,
};

test("only texts for people are editable", () => {
  assert.equal(isEditablePath("home", "hero.title"), true);
  assert.equal(isEditablePath("home", "sections.0.tags.0"), true);
  for (const path of ["hero.image", "hero.primary.href", "sections.0.id", "breadcrumb.home", "schema.description"]) {
    assert.equal(isEditablePath("home", path), false, path);
  }
  assert.equal(isEditablePath("centers", "centers.1.address"), false);
  assert.equal(isEditablePath("centers", "labels.address"), true);
  assert.equal(isEditablePath("home", "hero..title"), false);
});

test("collects string leaves in page order, arrays item by item", () => {
  const paths = collectTextFields("activities", page).map((field) => field.path);
  assert.deepEqual(paths, [
    "meta.title",
    "meta.description",
    "hero.title",
    "hero.primary.label",
    "hero.pillars.0",
    "hero.pillars.1",
    "sections.0.name",
    "sections.0.summary",
    "sections.0.tags.0",
    "privacyAfter",
  ]);
});

test("applies changes without touching the defaults or non-text values", () => {
  const before = structuredClone(page);
  const result = applyOverrides("activities", page, {
    "hero.title": "Nuevo título",
    "hero.pillars.1": "Competición",
    "hero.image": "/evil.jpg",
    "hero.primary.href": "javascript:alert(1)",
    "sections.0.id": "x",
    "founded": "2020",
    "hero.missing": "x",
    "__proto__.polluted": "x",
    "hero.title.length": "x",
  });
  assert.equal(result.hero.title, "Nuevo título");
  assert.equal(result.hero.pillars[1], "Competición");
  assert.equal(result.hero.image, "/photos/grupo.jpg");
  assert.equal(result.hero.primary.href, "/contacto");
  assert.equal(result.sections[0].id, "barre");
  assert.equal(result.founded, 2019);
  assert.equal("missing" in result.hero, false);
  assert.equal({}.polluted, undefined);
  assert.deepEqual(page, before);
});

test("broken stored data falls back to the defaults", () => {
  assert.equal(applyOverrides("home", page, null), page);
  assert.equal(applyOverrides("home", page, ["x"]), page);
  assert.equal(applyOverrides("home", page, { "hero.title": 42 }), page);
});

test("validation keeps only real changes, normalized", () => {
  const result = validateChanges("activities", page, {
    "hero.title": "  Entrenamos para vivir mejor.\r\n",
    "hero.primary.label": "Empieza hoy\u0007",
    "privacyAfter": "",
  });
  assert.deepEqual(result, { ok: true, overrides: { "hero.primary.label": "Empieza hoy" } });
});

test("validation rejects unknown paths, non-text values, empty texts and long texts", () => {
  const long = "x".repeat(maxLengthFor("Quiero entrenar") + 1);
  const result = validateChanges("activities", page, {
    "hero.image": "/x.jpg",
    "hero.title": 7,
    "meta.title": "   ",
    "hero.primary.label": long,
  });
  assert.equal(result.ok, false);
  assert.deepEqual(
    result.issues.map(({ path, problem }) => `${path}:${problem}`),
    ["hero.image:unknown", "hero.title:not-text", "meta.title:empty", "hero.primary.label:too-long"],
  );
  assert.deepEqual(validateChanges("activities", page, "x"), { ok: false, issues: [{ path: "", problem: "invalid" }] });
});

test("labels read like the page, not like the code", () => {
  assert.deepEqual(describeField("activities", "hero.primary.label", page), {
    section: "Cabecera de la página",
    label: "Botón principal",
  });
  assert.deepEqual(describeField("activities", "sections.0.tags.0", page), {
    section: "Actividades",
    group: "Actividad 1: Barre",
    label: "Etiqueta 1",
  });
  assert.equal(describeField("activities", "hero.pillars.1", page).label, "Pilar 2");
  assert.ok(describeField("activities", "meta.title", page).hint);
});
