# Semantic Resource Paths

> **Status:** Proposal for discussion. The term names and JSON spellings below are illustrative.

A TD can expose a temperature as a flat property even though the value describes a
sensor inside a zone of a machine. `semanticPath` records that resource hierarchy on
the value schema. It does not describe the JSON payload path, the Form target, or the
network hops used to reach the resource.

## Proposed contract

| Member                 | Meaning                                                                                                           |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `semanticPath`         | Non-empty ordered list from the first resource below the source Thing to the resource represented by this schema. |
| Segment `name`         | Name in the source resource model; not a key in the TD or in a payload.                                           |
| Segment `@id`, `@type` | Optional resource identity and classes interpreted in the segment's effective context.                            |
| Segment `modelRef`     | Optional reference to an applicable model definition. A class IRI does not imply a retrievable model.             |

A schema can carry the path of a whole property value or of a nested member of an
action or event value. The path starts at the Thing that owns the source definition;
the root Thing is not a segment. A processor preserves segment order and compares
identities and classes after context expansion. It does not infer extra segments
from dotted names, insert nested data members, or create affordances from the path.

When a view imports the schema, the resolver preserves the original Thing, path, and
context. It resolves any carried `modelRef` against its original document base, or
preserves that base with the moved definition. It does not interpret such a reference
as a selector into the new view or resolve it against `Form.href` or the view's runtime
`base`. An absent path makes no claim about hierarchy.

## Example

Design sketch for a numeric property whose payload is still a single number:

```json
{
  "type": "number",
  "unit": "Cel",
  "semanticPath": [
    { "name": "zone3", "@id": "urn:example:machine:zone3" },
    { "name": "airSensor", "@type": "https://example.org/vocab/AirTemperatureSensor" }
  ]
}
```

Changing the affordance key from `zone3.temperature` to `inletTemperature` does not
change this path or the DataSchema.

## Adoption questions

- Align segment roles with existing linked-data vocabularies, including
  [SOSA/SSN alignment](https://github.com/w3c/wot-thing-description/issues/2241),
  before assigning new terms.
- Decide which segment facts are independently verifiable and when a `modelRef` is a
  required composition dependency rather than descriptive metadata.
- Test equal paths expressed with different context prefixes and relocated relative
  model references. Verify that payload validation does not depend on path metadata.
