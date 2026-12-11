# Composed Properties and Pinned Member Provenance

> **Status:** Proposal for discussion. The term names and JSON spellings below are illustrative.

A host can expose one object-valued property whose members are supplied by properties
of several Things. This is a new local affordance, not an imported affordance or a
guarantee that its source measurements were acquired atomically. The same field binding
pattern can describe the fields of an outbound message without defining that message's
transport or encoding.

## Bind a member to a source

`sourceProperty` on an output member is a JSON Pointer of the form
`/properties/<escaped-name>`. A sibling `sourceName` selects one declared projection
source; if omitted, an enclosing property's alias applies, otherwise the pointer
addresses the local resolved view. The output member's location identifies its
destination. A whole-member binding and bindings to its children cannot coexist.

A composed TD property has an object-valued schema, is read-only, and has a
`readproperty` Form at the host. A source must supply a value compatible with its
target schema without implicit conversion. Each required output member must have a
binding, either directly or through its children. The resolver can leave an optional
member unbound only if its valid selector finds no property in a validated, authorized
source. An unavailable source, a malformed pointer, an unverifiable pin, or a binding
cycle is a resolution error. Resolution does not read live values.

The resolver removes the authored selectors and records `wotproj:resolvedFrom` at each
bound member, retaining an imported source property's original provenance. It does not
assign a single source to the containing object. A local property selected as input is
identified by the original plan document and property pointer.

For example, the following authoring fragment assumes `pump` and `meter` are declared
sources and that the host provides the `status` Form:

```json
{
  "status": {
    "type": "object",
    "readOnly": true,
    "required": ["speed", "power"],
    "properties": {
      "speed": { "type": "number", "sourceName": "pump", "sourceProperty": "/properties/speed" },
      "power": { "type": "number", "sourceName": "meter", "sourceProperty": "/properties/activePower" }
    },
    "forms": [{ "op": "readproperty", "href": "https://example.org/view/status" }]
  }
}
```

## Repeat by declaration

An array member may carry `repeatByDeclaration` pointing to an immutable model
component declaration. One `items` schema defines the bindings for each matching
component. The resolver follows component links whose
[declaration correspondence](../wot-model-declarations/README.md#proposed-contract)
verifies against that declaration. It rejects ambiguous correspondence or duplicate
component identities; it does not match by name or type alone. It orders the bound
items by their absolute TD identities in Unicode code-point order and checks both
declared cardinality and `minItems`/`maxItems`.

The resolved array keeps one common `items` schema and an ordered `resolvedItems`
list of component identities and per-field provenance. The list records binding
facts, not extra value-validation rules. Changing the item set requires a new
resolved revision. The first design need not support nested repeats or a repeat
combined with a whole-array source binding.

## Retained input pins

For reproducible member binding, verify the exact bytes used for each contributing
source, component TD, model declaration, and required resolution input. A proposed
`resolvedSource` link carries the original source location and its verified byte
digest. It records a contributing input, including a support-only input, rather than
the origin of one particular field. An unused but verified manifest entry does not
become a contributing input. Conflicting digests for the same retained source
location must not be collapsed into one successful result.

The [versioned-reference proposal](../td-versioned-references/spec.md#82-wot-projection-plans)
governs revision selection and captured dependency bindings. A result link is evidence
of the input bytes used, not a substitute for the capture or for per-member provenance.
An ordinary consumer can use an already resolved TD without fetching those inputs.

## Adoption questions

- Decide which syntax needs a new vocabulary revision. These terms do not add
  processing to either existing experimental projection context.
- Specify what a host claims about freshness and how it reports unavailable runtime
  fields. Define stronger time alignment separately if an application needs it.
- Test an omitted optional field, a failed source instead of an absent field, a
  repeated component renamed without changing identity, and a source pin that differs
  after relocation.
