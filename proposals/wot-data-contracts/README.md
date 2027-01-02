# WoT Data Contracts and Binding Shape

> **Status:** Proposal for discussion. The term names and JSON spellings below are illustrative.

A DataSchema describes the logical value exchanged by an interaction. A Form may
carry that value in a different representation: ordered arguments, a flat sensor
record, or a message envelope. A binding can also need an external native type
definition to encode it. One schema reference must not silently stand in for all
three roles.

## Schema and mapping roles

| Role                                      | Proposed treatment                                                                                                                                                                                                                                                             |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Logical affordance value                  | Keep the ordinary property, action input/output, or event DataSchema. Resolve reusable definitions through explicit, typed references scoped to the source document and revision.                                                                                              |
| Form request and response representations | Describe the operation and direction to which a wire schema applies. Reuse `schemaDefinitions`, `response`, and `additionalResponses` where possible. Consider an explicit reference when the representation depends on framing or field encoding rather than just media type. |
| Binding-native type and mapping           | Identify the binding-specific type or encoding where necessary. A native type identifier does not replace a schema an ordinary WoT consumer must be able to interpret.                                                                                                         |

Moving a referenced schema preserves the origin of its context and reference. A
processor does not treat arbitrary strings in `default`, `const`, `enum`, or examples
as references. A binding may validate both the carrier and the decoded logical value
against their respective contracts; framing metadata is not validated as a
logical property value.

## Scalar, collection, and ordered argument shape

Use the existing DataSchema types for primitive values, objects, and arrays. Do not
add `type: "scalar"`: it would not say whether a record is one argument or several.
When a binding needs to distinguish those cases, a `single` layout passes the whole
logical value as one argument, including an array or record. A `named` layout maps
the fields of an object to separate named arguments. When the target binding is
positional, the proposed `fieldOrder` lists each mapped field exactly once in
binding order. JSON object order does not determine that order.

For example, the same object schema with `minimum` and `maximum` fields can be sent
as one record or mapped to two positional arguments. The consumer must honor the
selected binding layout rather than infer it from the JSON shape. Zero arguments,
one explicit `null`, and one empty object are distinct cases, even when a particular
carrier uses an empty argument map for zero arguments.

## Adoption questions

- Coordinate schema references, operation and direction with the
  [data-mapping proposal](https://github.com/w3c/wot-thing-description/pull/2162),
  [analysis](https://github.com/w3c/wot-thing-description/pull/2247), and
  [non-JSON payload work item](https://github.com/w3c/wot-thing-description/issues/2214).
- Decide which layout information belongs on a Form instead of the shared logical
  schema when different Forms encode the same logical value differently.
- Test a record passed whole and as named positional arguments, both with permuted
  JSON key order. Test one logical value with two Form-specific representations,
  including a response whose wire envelope differs from the logical response.
