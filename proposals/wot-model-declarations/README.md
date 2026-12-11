# Thing Model Declarations and Correspondence

> **Status:** Proposal for discussion. The term names and JSON spellings below are illustrative.

A TD's `type` link identifies an applicable Thing Model. It does not say which
model declaration a particular affordance or component link fulfills. Explicit
correspondence supports renamed affordances and repeated components without comparing
display names or guessing from compatible types.

## Proposed contract

- `instanceOfDeclaration` on an affordance or component link identifies declarations
  within its applicable parent model by document reference and definition pointer.
  A non-empty list asserts those matches; an empty list asserts no match in that
  scope; absence asserts nothing. A validator checks a positive assertion against
  the model applicable to that occurrence. It does not derive correspondence from a
  matching name or class alone.
- A component declaration can constrain the number of matching component instances.
  Model cardinality and `tm:optional` concern declarations, not the contents of a
  property payload. The presence of a child or organizing link does not assert
  ownership or import the child's interactions.
- Consider separate model metadata for whether undeclared interactions and components
  are admitted, whether a listing contains inherited members or only declared members,
  and whether the model is intended for standalone instantiation or use as a component.
  Model openness is not JSON Schema `additionalProperties`, and the listing mode
  does not change the effective model.

An importer preserves the source's applicable model and correspondence independently
of `wotproj:resolvedFrom`. A view-local name, a new parent model, or a rename does not
turn source correspondence into a declaration match in the view.

## Example

This TD component link claims fulfillment of the named component declaration;
the link does not import the zone's properties:

```json
{
  "rel": "td:subthing",
  "href": "https://example.org/machines/01/zones/inlet.td.json",
  "instanceOfDeclaration": ["https://example.org/models/machine/1.1.0.tm.json#/components/zone"]
}
```

The `components` map in this example is illustrative. This proposal does not add
such a map to the existing TM format. The
[composed-properties proposal](../wot-composed-properties/README.md#repeat-by-declaration)
uses the assertion without depending on that spelling.

## Adoption questions

- Choose how to give component declarations stable addresses and express their
  cardinalities alongside the existing Thing Model vocabulary.
- Specify how validators handle multiple applicable models and absent correspondence.
- Test renaming and inheritance separately from open/closed validation and repeated
  component membership. Include unrelated components of a compatible type.
