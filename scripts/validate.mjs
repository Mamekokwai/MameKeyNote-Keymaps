#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KEYMAPS_DIR = path.join(ROOT, "keymaps");

export const STANDARD_MODIFIERS = ["Ctrl", "Shift", "Alt", "Meta"];
const STD_SET = new Set(STANDARD_MODIFIERS);
const CUSTOM_RE = /^[A-Za-z0-9_-]{1,32}$/;
const CODE_RE = /^[A-Za-z0-9]+$/;
const MAC_EQ_RE = /^[^:]+::[A-Za-z0-9]+$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

const ROOT_KEYS = new Set([
  "version", "app", "layout", "defaultLocale", "categoryLabels",
  "customModifiers", "categoryColors", "bindings", "meta",
]);
const BINDING_KEYS = new Set(["mods", "code", "action", "note", "category", "i18n"]);
const I18N_LOCS = new Set(["zh", "en"]);
const I18N_FIELDS = new Set(["action", "short", "note"]);
const META_KEYS = new Set([
  "schemaVersion", "id", "appId", "appVersion", "name", "nameEn",
  "category", "categoryTags", "homepage", "matchProcesses", "aliases", "tags", "tagsEn",
  "platforms", "basePlatform", "macEquivalents", "presetType", "sourceType",
  "maintainerType", "sourceNote", "sourceNoteEn", "author", "revision",
  "updatedAt", "keyboardLayoutNote", "license",
]);

const CATS = new Set(["video", "design", "3d-cad", "dev", "notes", "office", "audio", "other"]);
const PLATS = new Set(["win", "mac", "linux"]);
const PRESETS = new Set(["official_default", "community_recommended", "personal"]);
const SOURCES = new Set(["official_docs", "community_tested", "independent_research"]);
const MAINT = new Set(["maintainer", "community", "personal"]);

export const ANSI_87_CODES = new Set([
  "Escape", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12",
  "PrintScreen", "ScrollLock", "Pause",
  "Backquote", "Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0",
  "Minus", "Equal", "Backspace", "Insert", "Home", "PageUp",
  "Tab", "KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP",
  "BracketLeft", "BracketRight", "Backslash", "Delete", "End", "PageDown",
  "CapsLock", "KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote", "Enter",
  "ShiftLeft", "KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period", "Slash", "ShiftRight", "ArrowUp",
  "ControlLeft", "MetaLeft", "AltLeft", "Space", "AltRight", "MetaRight", "ContextMenu", "ControlRight",
  "ArrowLeft", "ArrowDown", "ArrowRight",
]);

const normMods = (mods) => [
  ...STANDARD_MODIFIERS.filter((m) => mods.includes(m)),
  ...mods.filter((m) => !STD_SET.has(m)).sort((a, b) => a.localeCompare(b)),
];
const bid = (mods, code) => `${normMods(mods).join("+")}::${code}`;

export function walkJsonFiles(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkJsonFiles(p, acc);
    else if (e.name.endsWith(".json")) acc.push(p);
  }
  return acc.sort((a, b) => a.localeCompare(b));
}

export function validateSingleFile(filePath) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, "/");
  const issues = [];
  const checkAllowedKeys = (obj, allowed, ctx) => {
    for (const k of Object.keys(obj)) {
      if (!allowed.has(k)) issues.push(`${ctx}: unexpected property "${k}"`);
    }
  };
  const checkMaxLen = (val, max, ctx) => {
    if (typeof val === "string" && val.length > max) {
      issues.push(`${ctx} exceeds maxLength ${max} (${val.length})`);
    }
  };
  const checkUnique = (arr, ctx, { caseInsensitive = false } = {}) => {
    const seen = new Set();
    for (const item of arr) {
      const key = caseInsensitive && typeof item === "string" ? item.trim().toLowerCase() : item;
      if (seen.has(key)) issues.push(`${ctx}: duplicate item "${String(item)}"`);
      else seen.add(key);
    }
  };
  let data;
  try { data = JSON.parse(fs.readFileSync(filePath, "utf8")); }
  catch (err) { return { rel, data: null, issues: [`JSON parse error: ${err.message}`] }; }
  if (!data || typeof data !== "object" || Array.isArray(data)) return { rel, data: null, issues: ["Root must be object"] };
  checkAllowedKeys(data, ROOT_KEYS, "root");
  if (data.version !== 1) issues.push("version must be 1");
  if (typeof data.app !== "string" || !data.app.trim()) issues.push("app required");
  checkMaxLen(data.app, 80, "app");
  if (typeof data.layout !== "string" || !data.layout.trim()) issues.push("layout required");

  if (data.defaultLocale !== undefined && data.defaultLocale !== "zh" && data.defaultLocale !== "en") {
    issues.push('defaultLocale must be "zh" or "en"');
  }
  if (data.categoryLabels !== undefined) {
    if (!data.categoryLabels || typeof data.categoryLabels !== "object" || Array.isArray(data.categoryLabels)) {
      issues.push("categoryLabels must be object");
    } else for (const [k, v] of Object.entries(data.categoryLabels)) {
      if (!v || typeof v !== "object" || Array.isArray(v)) {
        issues.push(`categoryLabels["${k}"] must be object`);
      } else {
        checkAllowedKeys(v, I18N_LOCS, `categoryLabels["${k}"]`);
        if (v.zh !== undefined && typeof v.zh !== "string") issues.push(`categoryLabels["${k}"].zh must be string`);
        if (v.en !== undefined && typeof v.en !== "string") issues.push(`categoryLabels["${k}"].en must be string`);
        checkMaxLen(v.zh, 40, `categoryLabels["${k}"].zh`);
        checkMaxLen(v.en, 60, `categoryLabels["${k}"].en`);
      }
    }
  }
  const customMods = new Set();
  if (data.customModifiers !== undefined) {
    if (!Array.isArray(data.customModifiers)) issues.push("customModifiers must be array");
    else {
      checkUnique(data.customModifiers, "customModifiers");
      for (const m of data.customModifiers) {
        if (typeof m !== "string" || !CUSTOM_RE.test(m) || STD_SET.has(m)) issues.push(`Invalid customModifier: ${m}`);
        else customMods.add(m);
      }
    }
  }
  if (data.categoryColors !== undefined) {
    if (!data.categoryColors || typeof data.categoryColors !== "object" || Array.isArray(data.categoryColors)) {
      issues.push("categoryColors must be object");
    } else for (const [k, v] of Object.entries(data.categoryColors)) {
      if (typeof v !== "string" || !HEX_RE.test(v)) issues.push(`Invalid color for ${k}: ${v}`);
    }
  }

  const bMap = new Map();
  if (!Array.isArray(data.bindings) || data.bindings.length === 0) {
    issues.push("bindings must be non-empty array");
  } else {
    data.bindings.forEach((b, i) => {
      if (!b || typeof b !== "object" || Array.isArray(b)) { issues.push(`bindings[${i}] must be object`); return; }
      checkAllowedKeys(b, BINDING_KEYS, `bindings[${i}]`);
      if (!Array.isArray(b.mods)) { issues.push(`bindings[${i}].mods must be array`); return; }
      const seenM = new Set();
      for (const m of b.mods) {
        if (!STD_SET.has(m) && !customMods.has(m)) issues.push(`bindings[${i}] invalid mod: ${m}`);
        else if (seenM.has(m)) issues.push(`bindings[${i}] dup mod: ${m}`);
        else seenM.add(m);
      }
      if (typeof b.code !== "string" || !b.code.trim()) { issues.push(`bindings[${i}].code required`); return; }
      if (!CODE_RE.test(b.code)) issues.push(`bindings[${i}].code invalid pattern: ${b.code}`);
      if (data.layout === "ansi-87" && !ANSI_87_CODES.has(b.code)) issues.push(`bindings[${i}].code "${b.code}" not in ANSI-87`);
      if (typeof b.action !== "string" || !b.action.trim()) issues.push(`bindings[${i}].action required`);
      checkMaxLen(b.action, 120, `bindings[${i}].action`);
      if (typeof b.note !== "string") issues.push(`bindings[${i}].note must be string`);
      checkMaxLen(b.note, 300, `bindings[${i}].note`);
      if (typeof b.category !== "string") issues.push(`bindings[${i}].category must be string`);
      checkMaxLen(b.category, 40, `bindings[${i}].category`);
      if (b.i18n !== undefined) {
        if (!b.i18n || typeof b.i18n !== "object" || Array.isArray(b.i18n)) {
          issues.push(`bindings[${i}].i18n must be object`);
        } else {
          checkAllowedKeys(b.i18n, I18N_LOCS, `bindings[${i}].i18n`);
          for (const loc of ["zh", "en"]) {
            const entry = b.i18n[loc];
            if (entry === undefined) continue;
            if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
              issues.push(`bindings[${i}].i18n.${loc} must be object`);
              continue;
            }
            checkAllowedKeys(entry, I18N_FIELDS, `bindings[${i}].i18n.${loc}`);
            for (const f of ["action", "short", "note"]) {
              if (entry[f] !== undefined && typeof entry[f] !== "string") {
                issues.push(`bindings[${i}].i18n.${loc}.${f} must be string`);
              }
            }
            checkMaxLen(entry.action, 120, `bindings[${i}].i18n.${loc}.action`);
            checkMaxLen(entry.short, 40, `bindings[${i}].i18n.${loc}.short`);
            checkMaxLen(entry.note, 300, `bindings[${i}].i18n.${loc}.note`);
            if (loc === "en" && typeof entry.short === "string") {
              const trimmedShort = entry.short.trim();
              const words = trimmedShort ? trimmedShort.split(/\s+/) : [];
              if (words.length > 2) {
                issues.push(
                  `bindings[${i}].i18n.en.short exceeds 2 words (${words.length}): "${trimmedShort}"`,
                );
              }
            }
          }
        }
      }
      const id = bid(b.mods, b.code);
      if (bMap.has(id)) issues.push(`Duplicate binding: ${id}`);
      else bMap.set(id, b);
    });
  }

  const m = data.meta;
  if (!m || typeof m !== "object" || Array.isArray(m)) {
    issues.push("Missing meta object");
  } else {
    checkAllowedKeys(m, META_KEYS, "meta");
    if (m.schemaVersion !== "1.0") issues.push('meta.schemaVersion must be "1.0"');
    if (typeof m.id !== "string" || !KEBAB_RE.test(m.id)) issues.push("meta.id must be kebab-case");
    if (typeof m.appId !== "string" || !KEBAB_RE.test(m.appId)) issues.push("meta.appId must be kebab-case");
    if (typeof m.appVersion !== "string" || !m.appVersion.trim()) issues.push("meta.appVersion required");
    checkMaxLen(m.appVersion, 40, "meta.appVersion");
    if (typeof m.name !== "string" || !m.name.trim()) issues.push("meta.name required");
    checkMaxLen(m.name, 80, "meta.name");
    if (typeof m.nameEn !== "string" || !m.nameEn.trim()) issues.push("meta.nameEn required");
    checkMaxLen(m.nameEn, 80, "meta.nameEn");
    if (!CATS.has(m.category)) issues.push(`Invalid meta.category: ${m.category}`);
    if (m.categoryTags !== undefined) {
      if (!Array.isArray(m.categoryTags) || !m.categoryTags.every((c) => CATS.has(c))) {
        issues.push("Invalid meta.categoryTags");
      } else {
        checkUnique(m.categoryTags, "meta.categoryTags");
      }
    }
    if (m.homepage !== undefined) {
      if (typeof m.homepage !== "string" || !/^https:\/\/[^/\s]+/i.test(m.homepage.trim())) {
        issues.push(`Invalid meta.homepage: ${String(m.homepage)}`);
      }
      checkMaxLen(m.homepage, 200, "meta.homepage");
    }
    if (m.matchProcesses !== undefined) {
      if (!Array.isArray(m.matchProcesses)) issues.push("meta.matchProcesses must be array");
      else {
        checkUnique(m.matchProcesses, "meta.matchProcesses", { caseInsensitive: true });
        m.matchProcesses.forEach((p, i) => {
          if (typeof p !== "string" || !p.trim()) issues.push(`meta.matchProcesses[${i}] must be non-empty string`);
          checkMaxLen(p, 64, `meta.matchProcesses[${i}]`);
        });
      }
    }
    if (!Array.isArray(m.aliases)) issues.push("meta.aliases must be array");
    else {
      checkUnique(m.aliases, "meta.aliases", { caseInsensitive: true });
      m.aliases.forEach((a, i) => {
        if (typeof a !== "string" || !a.trim()) issues.push(`meta.aliases[${i}] must be non-empty string`);
        checkMaxLen(a, 40, `meta.aliases[${i}]`);
      });
    }
    if (m.tags !== undefined) {
      if (!Array.isArray(m.tags)) issues.push("meta.tags must be array");
      else {
        checkUnique(m.tags, "meta.tags");
        m.tags.forEach((t, i) => {
          if (typeof t !== "string" || !t.trim()) issues.push(`meta.tags[${i}] must be non-empty string`);
          checkMaxLen(t, 30, `meta.tags[${i}]`);
        });
      }
    }
    if (m.tagsEn !== undefined) {
      if (!Array.isArray(m.tagsEn)) issues.push("meta.tagsEn must be array");
      else {
        checkUnique(m.tagsEn, "meta.tagsEn");
        m.tagsEn.forEach((t, i) => {
          if (typeof t !== "string" || !t.trim()) issues.push(`meta.tagsEn[${i}] must be non-empty string`);
          checkMaxLen(t, 40, `meta.tagsEn[${i}]`);
        });
      }
    }
    if (!Array.isArray(m.platforms) || !m.platforms.length || !m.platforms.every((p) => PLATS.has(p))) issues.push("Invalid meta.platforms");
    else checkUnique(m.platforms, "meta.platforms");
    if (m.basePlatform !== "win" && m.basePlatform !== "mac") issues.push("Invalid meta.basePlatform");
    if (!PRESETS.has(m.presetType)) issues.push(`Invalid meta.presetType: ${m.presetType}`);
    if (!SOURCES.has(m.sourceType)) issues.push(`Invalid meta.sourceType: ${m.sourceType}`);
    if (!MAINT.has(m.maintainerType)) issues.push(`Invalid meta.maintainerType: ${m.maintainerType}`);
    if (typeof m.sourceNote !== "string" || !m.sourceNote.trim()) issues.push("meta.sourceNote required");
    checkMaxLen(m.sourceNote, 300, "meta.sourceNote");
    if (m.sourceNoteEn !== undefined) {
      if (typeof m.sourceNoteEn !== "string" || !m.sourceNoteEn.trim()) issues.push("meta.sourceNoteEn must be non-empty string");
      checkMaxLen(m.sourceNoteEn, 300, "meta.sourceNoteEn");
    }
    if (typeof m.author !== "string" || !m.author.trim()) issues.push("meta.author required");
    checkMaxLen(m.author, 60, "meta.author");
    if (!Number.isInteger(m.revision) || m.revision < 1) issues.push("meta.revision must be int >= 1");
    if (typeof m.updatedAt !== "string" || !ISO_RE.test(m.updatedAt) || Number.isNaN(Date.parse(m.updatedAt))) issues.push("Invalid meta.updatedAt");
    if (m.keyboardLayoutNote !== undefined) {
      if (typeof m.keyboardLayoutNote !== "string") issues.push("meta.keyboardLayoutNote must be string");
      checkMaxLen(m.keyboardLayoutNote, 120, "meta.keyboardLayoutNote");
    }
    if (m.license !== "CC-BY-4.0") issues.push('meta.license must be "CC-BY-4.0"');
    const exp = `keymaps/${m.category}/${m.id}.json`;
    if (m.category && m.id && rel !== exp) issues.push(`Path "${rel}" must match "${exp}"`);
    if (m.macEquivalents !== undefined) {
      if (!Array.isArray(m.macEquivalents)) issues.push("meta.macEquivalents must be array");
      else {
        checkUnique(m.macEquivalents, "meta.macEquivalents");
        for (const eq of m.macEquivalents) {
          if (typeof eq !== "string" || !MAC_EQ_RE.test(eq)) issues.push(`Invalid macEquivalents format: ${String(eq)}`);
          const hit = bMap.get(eq);
          if (!hit) issues.push(`macEquivalents missing binding: ${eq}`);
          else if (!hit.mods.includes("Ctrl")) issues.push(`macEquivalents must reference Ctrl binding: ${eq}`);
        }
      }
    }
  }
  return { rel, data, issues };
}

export function validateAllKeymaps() {
  const files = walkJsonFiles(KEYMAPS_DIR);
  const results = [];
  const seen = new Map();
  let errorCount = 0;
  for (const f of files) {
    const r = validateSingleFile(f);
    const id = r.data?.meta?.id;
    if (id) {
      if (seen.has(id)) r.issues.push(`Duplicate meta.id "${id}" also in ${seen.get(id)}`);
      else seen.set(id, r.rel);
    }
    errorCount += r.issues.length;
    results.push(r);
  }
  return { results, errorCount };
}

if (path.resolve(process.argv[1] || "") === fileURLToPath(import.meta.url)) {
  const { results, errorCount } = validateAllKeymaps();
  if (!results.length) { console.error("[validate] No keymaps found."); process.exit(1); }
  for (const r of results) {
    if (!r.issues.length) console.log(`[validate] OK: ${r.rel} (${r.data.bindings.length} bindings, rev ${r.data.meta.revision})`);
    else { console.error(`[validate] FAIL: ${r.rel}`); r.issues.forEach((x) => console.error("  - " + x)); }
  }
  if (errorCount > 0) process.exit(1);
  console.log(`[validate] All ${results.length} keymap file(s) passed.`);
}
