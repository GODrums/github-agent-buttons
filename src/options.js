const $ = (id) => document.getElementById(id);
const AAB = globalThis.AAB;
const FIELDS = { template: "", t3Provider: "", t3Model: "", cursorWorkspaces: "" };

const SAMPLE = {
  owner: "acme",
  repo: "web",
  number: 42,
  prTitle: "Speed up search",
  headRef: "feat/search",
  baseRef: "main",
  path: "src/search.ts",
  subjectType: "line",
  line: 52,
  outdated: false,
  diffHunk: "@@ -48,5 +48,6 @@ export function search(query) {\n   const results = [];\n-  const seen = {};\n+  const seen = {};\n+  const limit = 50;\n   for (const item of index) {",
  focusId: 2,
  comments: [
    { id: 1, author: "alice", body: "Use a Map here instead of an object.", url: "https://github.com/acme/web/pull/42#discussion_r1" },
    { id: 2, author: "bob", body: "Agreed, and keys can be numbers, so a Map avoids the string conversion.", url: "https://github.com/acme/web/pull/42#discussion_r2" },
  ],
};

function render() {
  const template = $("template").value;
  $("preview").textContent = AAB.buildPrompt(SAMPLE, { template });
  const unknown = AAB.unknownTokens(template);
  $("warn").hidden = unknown.length === 0;
  $("warn").textContent = unknown.length
    ? `Not a placeholder: ${unknown.map((n) => `{{${n}}}`).join(", ")}. It will appear as typed.`
    : "";
}

async function load() {
  const settings = await chrome.storage.sync.get({ ...FIELDS, instruction: "" });
  for (const k of Object.keys(FIELDS)) $(k).value = settings[k];
  // An empty template means the default. Show it so it can be edited, and
  // carry over a custom instruction from versions before templates.
  if (!settings.template.trim()) {
    const instruction = settings.instruction.trim();
    $("template").value = instruction
      ? AAB.DEFAULT_TEMPLATE.replace(AAB.DEFAULT_INSTRUCTION, () => instruction)
      : AAB.DEFAULT_TEMPLATE;
  }
  $("tokens").replaceChildren(
    ...Object.entries(AAB.TEMPLATE_TOKENS).flatMap(([name, what]) => {
      const dt = document.createElement("dt");
      dt.textContent = `{{${name}}}`;
      const dd = document.createElement("dd");
      dd.textContent = what;
      return [dt, dd];
    }),
  );
  render();
}

async function save() {
  const values = Object.fromEntries(Object.keys(FIELDS).map((k) => [k, $(k).value]));
  // Store the default as empty so later improvements to it apply.
  if (values.template.trim() === AAB.DEFAULT_TEMPLATE.trim()) values.template = "";
  await chrome.storage.sync.set(values);
  await chrome.storage.sync.remove("instruction");
  $("status").textContent = "Saved.";
  $("status").className = "ok";
}

$("template").addEventListener("input", () => {
  $("status").textContent = "";
  render();
});
$("reset").addEventListener("click", () => {
  $("template").value = AAB.DEFAULT_TEMPLATE;
  $("status").textContent = "";
  render();
});
$("save").addEventListener("click", save);
load();
