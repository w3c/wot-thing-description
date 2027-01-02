const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const Ajv = require("ajv");
const jsonld = require("jsonld");
const context = JSON.parse(readFileSync(join(__dirname, "../context.experimental-v1.jsonld"), "utf8"));
const planSchema = JSON.parse(readFileSync(join(__dirname, "../projection-plan.schema.json"), "utf8"));

const namespace =
  "https://raw.githubusercontent.com/marcschier/wot-thing-description/main/proposals/wot-projections/context.experimental-v1.jsonld#";
const options = {
  documentLoader: async () => {
    throw new Error("Vocabulary checks must not retrieve remote contexts.");
  }
};

test("experimental marker and IRI-valued terms expand to the assigned experiment", async () => {
  const [expanded] = await jsonld.expand(
    {
      ...context,
      "@type": "wot:projection",
      "wot:scenario": "https://example.org/scenarios/maintenance",
      "wot:resolvedFrom": "https://example.org/source#/properties/speed"
    },
    options
  );
  assert.deepEqual(expanded["@type"], [namespace + "projection"]);
  assert.deepEqual(expanded[namespace + "scenario"], [{ "@id": "https://example.org/scenarios/maintenance" }]);
  assert.deepEqual(expanded[namespace + "resolvedFrom"], [{ "@id": "https://example.org/source#/properties/speed" }]);
});

test("source entries retain their authored order and literal value kinds", async () => {
  const [expanded] = await jsonld.expand(
    {
      ...context,
      "wot:projects": [
        { "wot:sourceName": "second", "wot:selectAll": false },
        { "wot:sourceName": "first", "wot:selectAll": true }
      ]
    },
    options
  );
  const entries = expanded[namespace + "projects"][0]["@list"];
  assert.deepEqual(entries, [
    {
      [namespace + "sourceName"]: [{ "@value": "second" }],
      [namespace + "selectAll"]: [{ "@value": false }]
    },
    {
      [namespace + "sourceName"]: [{ "@value": "first" }],
      [namespace + "selectAll"]: [{ "@value": true }]
    }
  ]);
});

test("the compact schema accepts TD and TM selector shapes and rejects an object-valued reference", () => {
  const validate = new Ajv({ strict: false, validateFormats: false }).compile(planSchema);
  const plan = {
    "@type": ["Thing", "wot:projection"],
    id: "urn:example:view",
    "wot:scenario": "urn:example:diagnostics",
    "wot:projects": [{ "wot:sourceName": "pump", href: "./pump.td.json", type: "application/td+json" }],
    properties: { speed: { "td:ref": "./pump.td.json#/properties/speed" } }
  };
  assert.equal(validate(plan), true);
  assert.equal(validate({ ...plan, properties: { speed: { "td:ref": { href: "./pump.td.json" } } } }), false);
  assert.equal(
    validate({
      ...plan,
      properties: { speed: { ...plan.properties.speed, "tm:ref": "./pump.td.json#/properties/speed" } }
    }),
    false
  );
  assert.equal(
    validate({
      ...plan,
      "wot:projects": [{ "wot:sourceName": "pump", href: "./pump.tm.json", type: "application/tm+json" }],
      properties: { speed: { "tm:ref": "./pump.tm.json#/properties/speed" } }
    }),
    true
  );
});

test("another prefix expands to the same vocabulary without relying on its spelling", async () => {
  const [expanded] = await jsonld.expand(
    {
      "@context": { p: { "@id": namespace, "@prefix": true } },
      "@type": "p:projection",
      "p:sourceName": "pump"
    },
    options
  );
  assert.deepEqual(expanded["@type"], [namespace + "projection"]);
  assert.deepEqual(expanded[namespace + "sourceName"], [{ "@value": "pump" }]);
});

test("selection and source-option terms preserve their literal contents", async () => {
  const [expanded] = await jsonld.expand(
    {
      ...context,
      "wot:routing": "source",
      "wot:sourceDigest": "sha-256:" + "a".repeat(64),
      "wot:namePrefix": "pump",
      "wot:select": [{ "wot:affordanceKind": "property" }]
    },
    options
  );
  assert.deepEqual(expanded[namespace + "routing"], [{ "@value": "source" }]);
  assert.deepEqual(expanded[namespace + "sourceDigest"], [{ "@value": "sha-256:" + "a".repeat(64) }]);
  assert.deepEqual(expanded[namespace + "namePrefix"], [{ "@value": "pump" }]);
  assert.deepEqual(expanded[namespace + "select"], [{ [namespace + "affordanceKind"]: [{ "@value": "property" }] }]);
});

test("observation requests, rules, and named blocks preserve numbers, protocol keys, and rule text", async () => {
  const protocol = "https://example.org/bindings/collection";
  const byProtocol = { [protocol]: { samplingInterval: 20 } };
  const rules = [{ form: { href: "https://example.org/{group}/{affordance}", address: "plant/{thing}/{affordance}" } }];
  const templates = { fast: { "wot:observe": { samplingInterval: 250 } } };
  const [expanded] = await jsonld.expand(
    {
      ...context,
      "wot:observe": {
        samplingInterval: 0,
        publishingInterval: 100,
        "wot:byProtocol": byProtocol
      },
      "wot:templates": templates,
      "wot:projects": [{ "wot:apply": rules }]
    },
    options
  );
  assert.deepEqual(expanded[namespace + "observe"], [
    {
      [namespace + "samplingInterval"]: [{ "@value": 0 }],
      [namespace + "publishingInterval"]: [{ "@value": 100 }],
      [namespace + "byProtocol"]: [{ "@value": byProtocol, "@type": "@json" }]
    }
  ]);
  assert.deepEqual(expanded[namespace + "templates"], [{ "@value": templates, "@type": "@json" }]);
  assert.deepEqual(expanded[namespace + "projects"], [
    { "@list": [{ [namespace + "apply"]: [{ "@value": rules, "@type": "@json" }] }] }
  ]);
});

const ruleSource = {
  "wot:sourceName": "pump",
  href: "./pump.td.json",
  type: "application/td+json",
  "wot:routing": "projection",
  "wot:selectAll": true
};
const rulePlan = {
  "@type": ["Thing", "wot:projection", "wot:applyRules"],
  id: "urn:example:view",
  "wot:scenario": "urn:example:diagnostics",
  "wot:projects": [ruleSource]
};
const addressEffect = { form: { address: "plant/{thing}/{affordance}" } };
const compilePlan = () => new Ajv({ strict: false, validateFormats: false }).compile(planSchema);

test("each root or source rule input independently requires the declaration", () => {
  const validate = compilePlan();
  for (const input of [
    { "wot:apply": [{ title: "Pump" }] },
    { "wot:templates": { address: addressEffect } },
    { "wot:namespace": "plant" },
    { "wot:thingName": "pump1" },
    { "wot:projects": [{ ...ruleSource, "wot:apply": [addressEffect] }] }
  ]) {
    assert.equal(validate({ ...rulePlan, ...input }), true, JSON.stringify(input));
    assert.equal(
      validate({ ...rulePlan, ...input, "@type": ["Thing", "wot:projection"] }),
      false,
      JSON.stringify(input)
    );
  }
});

test("the compact schema rejects Form defaults and address variables in TM plans", () => {
  const validate = compilePlan();
  const tmPlan = { ...rulePlan, "@type": ["tm:ThingModel", "wot:projection", "wot:applyRules"] };
  assert.equal(validate({ ...tmPlan, "wot:apply": [{ title: "Pump" }] }), true);
  for (const input of [
    { "wot:namespace": "plant" },
    { "wot:thingName": "pump1" },
    { "wot:apply": [addressEffect] },
    { "wot:projects": [{ ...ruleSource, "wot:apply": [addressEffect] }] },
    { "wot:templates": { address: addressEffect } },
    { "wot:templates": { address: addressEffect }, "wot:apply": [{ template: "address" }] }
  ]) {
    assert.equal(validate({ ...rulePlan, ...input }), true, JSON.stringify(input));
    assert.equal(validate({ ...tmPlan, ...input }), false, JSON.stringify(input));
  }
});

test("the compact schema rejects obsolete plan and source members", () => {
  const validate = compilePlan();
  assert.equal(validate(rulePlan), true);
  assert.equal(validate({ ...rulePlan, "wot:observe": { publishingInterval: 100 } }), false);
  const obsolete = { "wot:formTemplate": { href: "https://edge.example/{affordance}" } };
  assert.equal(validate({ ...rulePlan, ...obsolete }), false);
  assert.equal(validate({ ...rulePlan, "wot:projects": [{ ...ruleSource, ...obsolete }] }), false);
});

test("rules need an effect or template and named blocks may contain only effects", () => {
  const validate = compilePlan();
  const tests = { "wot:affordanceKind": "property", match: { "@type": "urn:example:Signal" } };
  assert.equal(validate({ ...rulePlan, "wot:apply": [{ ...tests, "vendor:annotation": { value: 1 } }] }), true);
  assert.equal(
    validate({
      ...rulePlan,
      "wot:apply": [{ ...tests, template: "defaults" }],
      "wot:templates": { defaults: addressEffect }
    }),
    true
  );
  for (const rules of [[], [{}], [tests], [{ title: "Pump", security: ["nosec"] }]]) {
    assert.equal(validate({ ...rulePlan, "wot:apply": rules }), false, JSON.stringify(rules));
  }
  for (const templates of [
    {},
    { "": addressEffect },
    { bad: {} },
    { bad: { ...tests, ...addressEffect } },
    { bad: { template: "defaults" } }
  ]) {
    assert.equal(validate({ ...rulePlan, "wot:templates": templates }), false, JSON.stringify(templates));
  }
});

test("Form effects cannot set security or operations or be authored on source-routed entries", () => {
  const validate = compilePlan();
  for (const member of [
    { op: "readproperty" },
    { security: ["nosec"] },
    { scopes: ["read"] },
    { "wot:routing": "projection" }
  ]) {
    const form = { ...addressEffect.form, ...member };
    assert.equal(validate({ ...rulePlan, "wot:apply": [{ form }] }), false, JSON.stringify(member));
  }
  const { "wot:routing": routing, ...entry } = ruleSource;
  for (const source of [entry, { ...entry, "wot:routing": "source" }]) {
    assert.equal(validate({ ...rulePlan, "wot:projects": [{ ...source, "wot:apply": [{ title: "Pump" }] }] }), true);
    assert.equal(validate({ ...rulePlan, "wot:projects": [{ ...source, "wot:apply": [addressEffect] }] }), false);
  }
});

test("an observation effect is only valid on an imported property selector or a rule that can match properties", () => {
  const validate = compilePlan();
  const observe = { "wot:observe": { samplingInterval: 0 } };
  const selector = { "td:ref": "./pump.td.json#/properties/speed", ...observe };
  assert.equal(validate({ ...rulePlan, properties: { speed: selector } }), true);
  assert.equal(validate({ ...rulePlan, properties: { speed: observe } }), false);
  assert.equal(
    validate({ ...rulePlan, actions: { reset: { ...observe, "td:ref": "./pump.td.json#/actions/reset" } } }),
    false
  );
  assert.equal(validate({ ...rulePlan, "wot:apply": [{ "wot:affordanceKind": "property", ...observe }] }), true);
  assert.equal(validate({ ...rulePlan, "wot:apply": [{ "wot:affordanceKind": "action", ...observe }] }), false);
  assert.equal(validate({ ...rulePlan, "wot:apply": [{ "wot:observe": { samplingInterval: -1 } }] }), false);
});

test("organizing links and form-base provenance expand with the TD context", async () => {
  const tdContext = JSON.parse(readFileSync(join(__dirname, "../../../context/td-context-1.1.jsonld"), "utf8"));
  const hypermedia = "https://www.w3.org/2019/wot/hypermedia#";
  const td = "https://www.w3.org/2019/wot/td#";
  const base = "https://example.org/source/";
  const [expanded] = await jsonld.expand(
    {
      "@context": [tdContext["@context"], context["@context"]],
      links: [{ rel: namespace + "organizes", "wot:refName": "condition" }],
      forms: [{ "wot:resolvedFormBase": base }]
    },
    options
  );
  assert.deepEqual(expanded[td + "hasLink"], [
    {
      [hypermedia + "hasRelationType"]: [{ "@value": namespace + "organizes" }],
      [namespace + "refName"]: [{ "@value": "condition" }]
    }
  ]);
  assert.deepEqual(expanded[td + "hasForm"], [{ [namespace + "resolvedFormBase"]: [{ "@id": base }] }]);
});

test("rule constraints also apply when the plan has explicit affordances", () => {
  const validate = compilePlan();
  const properties = { speed: { "td:ref": "./pump.td.json#/properties/speed" } };
  const plan = { ...rulePlan, "wot:projects": [{ ...ruleSource, "wot:selectAll": false }], properties };
  assert.equal(validate(plan), true);
  assert.equal(validate({ ...plan, "@type": ["Thing", "wot:projection"], "wot:apply": [{ title: "Pump" }] }), false);
  assert.equal(
    validate({ ...plan, "@type": ["tm:ThingModel", "wot:projection", "wot:applyRules"], "wot:thingName": "pump1" }),
    false
  );
});

test("component paths keep IRI order and subjects expand as IRIs", async () => {
  const via = [
    "https://models.example/cell/1.0.0.tm.json#/links/0",
    "https://models.example/robot/1.0.0.tm.json#/links/1"
  ];
  const subject = "urn:example:cell:1";
  const [expanded] = await jsonld.expand({ ...context, "wot:via": via, "wot:subject": subject }, options);
  assert.deepEqual(expanded[namespace + "via"], [{ "@list": via.map((id) => ({ "@id": id })) }]);
  assert.deepEqual(expanded[namespace + "subject"], [{ "@id": subject }]);
});

test("JSON-LD expansion makes relative subjects absolute, so the authored value is checked first", async () => {
  const base = "https://plans.example/views/";
  const [expanded] = await jsonld.expand(
    { ...context, "wot:subject": "./cell", "wot:via": ["./cell.tm.json#/links/0"] },
    { ...options, base }
  );
  assert.deepEqual(expanded[namespace + "subject"], [{ "@id": base + "cell" }]);
  assert.deepEqual(expanded[namespace + "via"], [{ "@list": [{ "@id": base + "cell.tm.json#/links/0" }] }]);
});

test("the compact schema places component paths and subjects only on supported selections", () => {
  const validate = compilePlan();
  const via = ["https://models.example/cell/1.0.0.tm.json#/links/0"];
  const tmSelector = (map) => ({ "tm:ref": `https://models.example/robot/1.0.0.tm.json#/${map}/position` });
  const tmPlan = {
    "@type": ["tm:ThingModel", "wot:projection"],
    id: "urn:example:model-view",
    "wot:scenario": "urn:example:diagnostics",
    "wot:projects": [{ "wot:sourceName": "cell", href: "./cell.tm.json", type: "application/tm+json" }]
  };
  for (const map of ["properties", "actions", "events"]) {
    const selector = { ...tmSelector(map), "wot:via": via, "wot:subject": "urn:example:cell:1" };
    assert.equal(validate({ ...tmPlan, [map]: { selected: selector } }), true, map);
  }
  for (const selector of [
    { ...tmSelector("properties"), "wot:via": [] },
    { ...tmSelector("properties"), "wot:via": ["./cell.tm.json#/links/0"] },
    { ...tmSelector("properties"), "wot:via": ["x:"] },
    { ...tmSelector("properties"), "wot:via": via[0] },
    { "td:ref": "./pump.td.json#/properties/speed", "wot:via": via },
    { type: "number", "wot:via": via }
  ]) {
    assert.equal(validate({ ...tmPlan, properties: { selected: selector } }), false, JSON.stringify(selector));
  }
  const tdPlan = {
    "@type": ["Thing", "wot:projection"],
    id: "urn:example:view",
    "wot:scenario": "urn:example:diagnostics",
    "wot:projects": [{ "wot:sourceName": "pump", href: "./pump.td.json", type: "application/td+json" }]
  };
  const tdSelector = { "td:ref": "./pump.td.json#/actions/reset" };
  assert.equal(
    validate({ ...tdPlan, actions: { reset: { ...tdSelector, "wot:subject": "urn:example:pump:1" } } }),
    true
  );
  assert.equal(validate({ ...tdPlan, actions: { reset: { ...tdSelector, "wot:via": via } } }), false);
  for (const subject of ["./pump", "x:", ["urn:example:pump:1"]]) {
    assert.equal(validate({ ...tdPlan, actions: { reset: { ...tdSelector, "wot:subject": subject } } }), false);
  }
  assert.equal(
    validate({ ...tdPlan, properties: { local: { type: "number", "wot:subject": "urn:example:pump:1" } } }),
    false
  );
  const tdActions = { actions: { reset: tdSelector } };
  assert.equal(validate({ ...tdPlan, ...tdActions }), true);
  assert.equal(validate({ ...rulePlan, "wot:apply": [{ title: "Pump" }] }), true);
  for (const member of [{ "wot:via": via }, { "wot:subject": "urn:example:pump:1" }]) {
    const label = JSON.stringify(member);
    assert.equal(validate({ ...tdPlan, ...tdActions, ...member }), false, "root " + label);
    const source = { ...tdPlan["wot:projects"][0], ...member };
    assert.equal(validate({ ...tdPlan, ...tdActions, "wot:projects": [source] }), false, "source " + label);
    assert.equal(validate({ ...rulePlan, "wot:apply": [{ title: "Pump", ...member }] }), false, "rule " + label);
    assert.equal(
      validate({ ...rulePlan, "wot:templates": { bad: { title: "Pump", ...member } } }),
      false,
      "block " + label
    );
  }
});

test("item links name component declarations as a set of IRIs", async () => {
  const tdContext = JSON.parse(readFileSync(join(__dirname, "../../../context/td-context-1.1.jsonld"), "utf8"));
  const contexts = [tdContext["@context"], context["@context"]];
  const declarations = [
    "https://models.example/cell/1.0.0.tm.json#/links/0",
    "https://models.example/cell/1.0.0.tm.json#/links/1"
  ];
  const [expanded] = await jsonld.expand(
    { "@context": contexts, links: [{ rel: "item", "wot:instanceOfDeclaration": declarations }] },
    options
  );
  const [link] = expanded["https://www.w3.org/2019/wot/td#hasLink"];
  assert.deepEqual(
    new Set(link[namespace + "instanceOfDeclaration"]),
    new Set(declarations.map((id) => ({ "@id": id })))
  );

  const compact = await jsonld.compact(
    { [namespace + "instanceOfDeclaration"]: [{ "@id": declarations[0] }] },
    contexts,
    options
  );
  assert.deepEqual(compact["wot:instanceOfDeclaration"], [declarations[0]]);
});

test("the compact link shape checks the item relation and declaration array only when present", () => {
  const ajv = new Ajv({ strict: false, validateFormats: false }).addSchema(planSchema, "plan");
  const validate = ajv.getSchema("plan#/definitions/instanceOfDeclarationLink");
  const declaration = "https://models.example/cell/1.0.0.tm.json#/links/0";
  const link = {
    rel: "item",
    href: "https://things.example/robot-1.td.json",
    "wot:instanceOfDeclaration": [declaration]
  };
  assert.equal(validate({ rel: "type", href: "https://models.example/cell/1.0.0.tm.json" }), true);
  assert.equal(validate(link), true);
  assert.equal(validate({ ...link, rel: "type" }), false);
  assert.equal(validate({ "wot:instanceOfDeclaration": [declaration] }), false);
  for (const value of [[], ["./cell.tm.json#/links/0"], ["x:"], [declaration, declaration], declaration]) {
    assert.equal(validate({ ...link, "wot:instanceOfDeclaration": value }), false, JSON.stringify(value));
  }
});

test("optional component pointers identify one link by its array index", () => {
  const ajv = new Ajv({ strict: false, validateFormats: false }).addSchema(planSchema, "plan");
  const validate = ajv.getSchema("plan#/definitions/optionalComponentPointer");
  assert.equal(validate("/links/0"), true);
  assert.equal(validate("/links/12"), true);
  for (const pointer of ["/links/01", "/properties/x", "/links/0/href"]) {
    assert.equal(validate(pointer), false, pointer);
  }
});

test("placeholder and rebound prefix terms remain distinct from the experiment", async () => {
  const placeholder = "https://example.org/wot/projection#";
  const [expanded] = await jsonld.expand(
    {
      "@context": { wot: { "@id": placeholder, "@prefix": true } },
      "@type": "wot:projection",
      "wot:sourceName": "pump"
    },
    options
  );
  assert.deepEqual(expanded["@type"], [placeholder + "projection"]);
  assert.deepEqual(expanded[placeholder + "sourceName"], [{ "@value": "pump" }]);
  assert.equal(expanded[namespace + "sourceName"], undefined);
  assert.equal(expanded["@type"].includes(namespace + "projection"), false);
});
