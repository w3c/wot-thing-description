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

test("observation requests and form templates preserve numbers, protocol keys, and template text", async () => {
  const protocol = "https://example.org/bindings/collection";
  const byProtocol = { [protocol]: { samplingInterval: 20 } };
  const template = { href: "https://example.org/{group}/{affordance}" };
  const [expanded] = await jsonld.expand(
    {
      ...context,
      "wot:observe": {
        samplingInterval: 0,
        publishingInterval: 100,
        "wot:byProtocol": byProtocol
      },
      "wot:projects": [{ "wot:formTemplate": template }]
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
  assert.deepEqual(expanded[namespace + "projects"], [
    {
      "@list": [
        {
          [namespace + "formTemplate"]: [{ "@value": template, "@type": "@json" }]
        }
      ]
    }
  ]);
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
