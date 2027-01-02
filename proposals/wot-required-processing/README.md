# Required Processing for WoT Documents

> **Status:** Proposal for discussion. The term names and JSON spellings below are illustrative.

Some extensions change whether a document or object can be interpreted at all. For
example, a projection selector has no executable Form until it is resolved.
An ordinary annotation must not have that effect. Neither an RDF class assertion
nor a profile claim is a general instruction to run a processor.

## Proposed contract

A possible `requires` member lists absolute or context-expanded feature IRIs whose
processing is required for the document root or the object carrying the declaration.
The feature definition specifies applicable scopes and how processing completes.
Processors implementing the declaration mechanism:

1. Validate the declaration and feature placement before interpreting the affected
   content. Match feature IRIs after context expansion.
2. Refuse to execute or report successful interpretation of the affected content if a
   required feature cannot be processed. An unsupported document-level feature blocks
   admission as a usable TD/TM. An unsupported object-level feature blocks that object
   and operations depending on it, not independent affordances.
3. Preserve the declaration and uninterpreted affected content when relaying the
   document without resolving it. An unknown descriptive `@type` or unrelated
   profile claim does not establish a processing requirement.

This rule cannot make a legacy processor detect a declaration it does not know.
A deployment that accepts unresolved inputs needs an admission mechanism that
recognizes the required-processing signal before exposing an ordinary TD. The
[projection marker `wot:projection`](../wot-projections/spec.md#12-experimental-vocabulary)
is a concrete example; this proposal neither replaces that marker nor assumes
that a generic `requires` member has already been standardized.

## Adoption questions

- Select the carrier for a fail-closed signal, including whether it needs a separate
  envelope or media-type negotiation for legacy deployments.
- Decide how to identify supported revisions and compose scope with inheritance and
  scoped contexts. Feature discovery does not authorize implementation download.
- Test rejection of an unsupported feature on the root, isolation of an unsupported
  affordance, and continued interpretation of a normal unknown semantic annotation.
