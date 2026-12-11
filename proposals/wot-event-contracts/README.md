# Event Contracts and Occurrence Identity

> **Status:** Proposal for discussion. The term names and JSON spellings below are illustrative.

An event definition describes a reusable notification payload contract. An event
affordance selects the notification data it exposes. An occurrence is one emitted
event. A proxy and an action that operates on an occurrence need these identities
to remain distinct.

## Proposed contract

| Construct               | Proposed meaning                                                                                                                                                                                                                                                                                    |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eventContract`         | Reference to a reusable event-data definition. Resolve it as a definition reference, not as projection selection or an occurrence identifier.                                                                                                                                                       |
| `eventContractType`     | IRI identifying a particular payload contract. A binding can map this to an event protocol's contract identifier, such as CloudEvents `type`. It is not the event source, occurrence ID, transport classification, or semantic `@type` of the Thing.                                                |
| `selectFields`          | Explicit field selection from the referenced schema, using JSON Pointers that identify existing members. Selection must agree with the notification `data` schema and is distinct from a runtime subscription filter. A binding that flattens fields must define escaping and treatment of aliases. |
| `actsOn`                | Reference from an action to the event affordance whose occurrence it operates on. The action's input and binding identify the fields used for correlation. A reference does not grant authorization or identify a particular occurrence.                                                            |
| Event identity handling | A transparent proxy preserves the source correlation identity. A re-emitter uses its own occurrence identity; it may report original provenance according to its binding. A profile identifies which source/ID pair an application can use.                                                         |

For example, an alert contract can define machine, severity, and text; one event
affordance exposes severity and text, while a second also exposes the machine. A
host that emits a new alert from a source notification does not make the host ID
usable for addressing the source occurrence. If an acknowledgement is supported,
the TD declares the event relationship and the action schema; the binding specifies
how the correct occurrence is identified.

Authorization for subscription, forwarding, or action invocation is still checked
through the selected Form and its binding. Neither an event contract reference nor
a correlating identifier supplies credentials.

## Adoption questions

- Choose how a producer versions an incompatible event payload and whether selection
  is part of the resulting contract identifier or a separate affordance fact.
- Specify whether field-selection ordering matters outside order-sensitive bindings.
  Retain ordinary event subscription and cancellation schemas.
- Test two occurrences of one contract, two different selections of one event
  definition, and the same original occurrence forwarded and re-emitted by a host.
