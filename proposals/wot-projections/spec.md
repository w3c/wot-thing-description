# WoT Projection Plans

> **Status:** Working draft for discussion. This document is a proposal, not a W3C
> specification.
>
> The experimental vocabulary below is controlled by this proposal repository,
> not assigned by W3C or the OPC Foundation. Normative terms
> (MUST, MUST NOT, SHOULD, and MAY) are used to make the proposed processing contract
> concrete; they do not imply Working Group adoption.

## Abstract

A projection plan uses a WoT Thing Description (TD) or Thing Model (TM) envelope marked
as unresolved. The plan identifies source TDs or TMs and selects affordances by reference
in the envelope's affordance maps. A projection-aware processor combines those affordances
with complete local definitions and permitted annotations to produce an ordinary TD or TM.

The proposal does not define a separate document format or media type. It does not define
protocol bindings or materialization into a platform-specific information model.

## 1. Introduction

TDs describe Things and TMs describe reusable models. Applications that need a focused view
across multiple documents otherwise maintain a separate TD or TM whose definitions may drift
from its sources.

A projection plan is a TD or TM envelope marked to indicate that it is not yet an ordinary,
usable TD or TM. It describes selections by reference, optionally contributes annotations or
local affordance definitions, and can be resolved by a projection-aware
processor. Its source manifest can constrain revisions by the source's declared
profile: SemVer TM floors are uncapped, SemVer TD floors select within a major,
and incremental sources require an explicit compatibility line. Resolution
produces a complete TD or TM that existing WoT implementations can process.

A projection plan is distinct from TM inheritance and reuse mechanisms such as `tm:extends`,
`tm:submodel`, and ordinary `tm:ref`. It selects definitions across source documents to
create a task-specific resolved envelope; it does not change the meaning of those existing
mechanisms.

The separate [TD Composition and Reuse proposal](../td-composition/README.md) introduces
provisional `td:extends`, `td:subthing`, and `td:ref` terms for ordinary TD-to-TD use.
This experiment uses `td:ref` for selectors into TD sources without changing
ordinary TD-to-TD composition.

### 1.1 Conformance

This proposal describes requirements for projection-plan authors, ordinary TD/TM admission
processors, and projection-aware processors. An ordinary TD/TM processor MUST reject an
unresolved projection marker unless it invokes projection-aware processing.
When it rejects a document because the root type expands to the projection marker, it
SHOULD report a distinct unresolved projection plan diagnostic
(`unresolved-projection-plan`), rather than only a generic TD/TM validation error.
This diagnostic does not prescribe an error format or require an ordinary processor to
implement projection resolution.

A projection-aware processor MUST either return a fully resolved and validated TD or TM or
report a resolution error. It MUST NOT expose an unresolved plan as an ordinary TD or TM,
and MUST NOT report partial resolution as successful.

### 1.2 Experimental vocabulary

The terms of this experiment use one namespace:

`https://raw.githubusercontent.com/marcschier/wot-thing-description/main/proposals/wot-projections/context.experimental-v1.jsonld#`

The [experimental JSON-LD context](context.experimental-v1.jsonld) binds
`wot:` to this namespace. The namespace and context are controlled by this
repository; neither is a W3C or OPC Foundation vocabulary assignment. A later
standard vocabulary is a separate version, not an implicit alias. During the
experiment, the namespace stays stable and incompatible changes are made in place.
The commit or pull request lists incompatible changes so that implementers can update.

The namespace IRI identifies terms; it is not a context location to load. The
corresponding URL on the fork's `main` branch currently returns HTTP 404. Load
the context artifact from the selected experimental revision, for example through
a relative `@context` reference when the file is alongside the plan, or from a URL
pinned to that revision's commit.

The common OPC WoT vocabulary in OPC 10101-1 also uses `wot:`, but binds it to
`http://opcfoundation.org/UA/WoT#`. The two namespaces are distinct even when a
term has the same local name.

The terms are `projection`, `scenario`, `projects`, `sourceName`, `routing`,
`sourceDigest`, `namePrefix`, `selectAll`, `select`, `affordanceKind`,
`resolvedFrom`, `organizes`, `refName`, `observe`, `byProtocol`, `applyRules`,
`apply`, `templates`, `namespace`, `thingName`, `via`, `subject`,
`instanceOfDeclaration` and `resolvedFormBase`, with the meanings defined below.
The context represents `projects` as an ordered list, `via` as an ordered list of
IRIs, `instanceOfDeclaration` as an unordered set of IRIs, and `scenario`,
`subject`, `resolvedFrom` and `resolvedFormBase` as IRI-valued members. It scopes the unprefixed interval
members to `observe` and represents `byProtocol`, `apply` and `templates` as
JSON values, preserving the map's protocol keys and the members of rules and
named blocks.
Consumers MUST identify terms by their expanded IRIs, not the literal `wot`
prefix. The earlier `https://example.org/wot/projection#` placeholders MUST NOT
be treated as aliases for this vocabulary.

Other `https://example.org/` IRIs in the examples remain illustrative scenario
and domain identifiers. This experiment does not assign the other proposals'
provisional `td:` terms or version-profile vocabulary.

A projection selector uses `td:ref` for a TD source and `tm:ref` for a TM source,
regardless of the plan's result kind (Section 5).
`td:` denotes `https://www.w3.org/2019/wot/td#`. The marker does not assign a W3C term.
Source floors and incremental compatibility lines follow the separate contract in the
[versioned-reference proposal][Versioned-reference proposal]. Cross-kind selection does
not permit cross-kind ordinary composition or waive final TD/TM validation.

## 2. Terminology

**Projection plan:** A TD or TM envelope whose root type includes the projection marker.

**Source:** A TD, TM, or projection plan listed in a projection plan's source manifest.

**Selection:** An affordance reference or bulk rule that identifies affordances to include in
the resolved view.

**Imported affordance:** A selected source affordance included in the result.

**Local affordance:** A complete affordance definition authored directly in the projection
plan rather than selected from a source.

**Resolved view:** The ordinary TD or TM produced by resolving a projection plan.

**Routing:** The choice of whether an imported affordance's forms address its source endpoint
or the projection endpoint.

**Component declaration:** A `tm:submodel` link object in a Thing Model revision.

**Component occurrence:** A concrete child Thing that fulfills a component declaration for
one parent Thing during instantiation.

**Subject:** The Thing that an imported affordance describes in the resolved view. It can
differ from the Thing that serves the view.

## 3. Projection envelope

A projection plan MUST use an ordinary TD or TM envelope. Its root `@type` MUST include
the projection marker `wot:projection` and exactly one ordinary root kind
(`Thing` or `tm:ThingModel`). The ordinary root kind determines the result
kind. A separate `wot:projectionKind` member MUST NOT be present.

The envelope MUST include:

- an absolute `id`;
- an absolute `wot:scenario` IRI identifying the purpose of the view;
- a non-empty ordered `wot:projects` source manifest; and
- at least one imported selection or local affordance.

The root `@type` MAY also include `wot:applyRules`, which declares rule
processing (Section 5.6). A plan with that declaration MAY carry the root members
`wot:apply`, `wot:templates`, `wot:namespace` and `wot:thingName`.

The plan uses the ordinary media type for its envelope kind: `application/td+json` for a TD
or `application/tm+json` for a TM. There is no projection-specific media type or stored
document kind. The projection marker distinguishes an unresolved plan from an ordinary TD
or TM after retrieval.

`wot:scenario` is the machine-readable purpose for which the view is intended. Resolution
MUST copy the exact IRI to the resolved TD or TM root. The organization or specification that
establishes a scenario defines its IRI; this proposal defines no scenario identifiers.
Consumers compare the IRI to identify a view intended for a known purpose. A title, an
arbitrary `@type`, or a vendor convention does not substitute for it. The scenario is not an
RDF class: ordinary `@type` assertions on the plan or its selections retain their RDF
class-membership meaning and do not identify the view's purpose.

`wot:projects` is declared as an ordered list (`@container: @list`) in the JSON-LD
context rather than as a set, because Section 6 ranks selections by source position.

A plan MAY select from a TD, a TM, or another projection plan. Its own root kind governs
admission of the result. An incomplete TM can remain a TM, but MUST NOT be served as an
executable TD without completion and full TD validation.

The example below inlines the experimental context bindings it uses:

```json
{
  "@context": [
    "https://www.w3.org/2022/wot/td/v1.1",
    {
      "td": {
        "@id": "https://www.w3.org/2019/wot/td#",
        "@prefix": true
      },
      "tm": {
        "@id": "https://www.w3.org/2019/wot/tm#",
        "@prefix": true
      },
      "tm:minVersion": {
        "@id": "https://www.w3.org/2019/wot/tm#minVersion",
        "@type": "http://www.w3.org/2001/XMLSchema#string"
      },
      "td:minVersion": {
        "@id": "https://www.w3.org/2019/wot/td#minVersion",
        "@type": "http://www.w3.org/2001/XMLSchema#string"
      },
      "wot": "https://raw.githubusercontent.com/marcschier/wot-thing-description/main/proposals/wot-projections/context.experimental-v1.jsonld#",
      "wot:projects": {
        "@id": "https://raw.githubusercontent.com/marcschier/wot-thing-description/main/proposals/wot-projections/context.experimental-v1.jsonld#projects",
        "@container": "@list"
      },
      "wot:scenario": {
        "@id": "https://raw.githubusercontent.com/marcschier/wot-thing-description/main/proposals/wot-projections/context.experimental-v1.jsonld#scenario",
        "@type": "@id"
      },
      "wot:resolvedFrom": {
        "@id": "https://raw.githubusercontent.com/marcschier/wot-thing-description/main/proposals/wot-projections/context.experimental-v1.jsonld#resolvedFrom",
        "@type": "@id"
      }
    }
  ],
  "@type": ["Thing", "wot:projection"],
  "id": "urn:example:building:maintenance-view",
  "title": "Pump condition view",
  "wot:scenario": "https://example.org/scenarios/predictive-maintenance",
  "wot:projects": [
    {
      "wot:sourceName": "pump",
      "href": "./pump.td.json",
      "type": "application/td+json",
      "td:minVersion": "1.2.0",
      "wot:routing": "source",
      "wot:select": [{ "wot:affordanceKind": "property" }]
    }
  ],
  "properties": {
    "pumpSpeed": {
      "td:ref": "./pump.td.json#/properties/pumpSpeed",
      "title": "Pump speed for condition monitoring",
      "@type": "https://example.org/ontology/ConditionSignal"
    },
    "viewStatus": {
      "type": "string",
      "readOnly": true,
      "forms": [
        {
          "href": "/status",
          "op": "readproperty",
          "contentType": "application/json"
        }
      ]
    }
  }
}
```

`pumpSpeed` is an imported selection because its `td:ref` identifies a declared TD source and
points to an affordance in the matching map. Its `@type` annotation adds ordinary RDF class
membership for the maintenance model; it does not identify the view's purpose. `viewStatus`
is a local definition because it does not use a projection-selection reference; it must
satisfy ordinary TD requirements.

An unresolved plan is not yet an executable TD/TM. Projection-aware admission MUST validate
the envelope and projection grammar. Local affordances MUST satisfy the ordinary definition
requirements for the envelope kind. Imported selectors are validated as references and
annotations and are completed during resolution. The processor removes the projection marker,
the rule-processing declaration, source manifest, rules, named blocks, address template inputs,
component paths, and unresolved selectors, retains the plan's identifier and scenario, and
validates the resulting ordinary TD or TM before returning it.

### 3.1 Organizing plans

A plan MAY organize other plans by including entries in its root `links` array with the
extension relation `wot:organizes`. In `rel`, authors MUST use its absolute
IRI in the experimental namespace, not the compact spelling. Each organizing
link MUST have an `href` that identifies a whole marked projection plan without
a fragment and a non-empty string `wot:refName` unique among the organizing
links of that plan. Resolve the `href` against the organizing plan's effective
base URI. For example, with the context in Section 3:

```json
{
  "rel": "https://raw.githubusercontent.com/marcschier/wot-thing-description/main/proposals/wot-projections/context.experimental-v1.jsonld#organizes",
  "href": "./condition-signals.td.json",
  "wot:refName": "condition"
}
```

An organizing link names a group; it does not select a source, supply a selector target,
or include or merge any member of the target plan. The organizing graph MUST be acyclic.
Before using a group association, the processor MUST validate the reachable organizing
graph from the organizing plan: each target MUST be a marked plan and no path may return
to the same plan document, even through a different URI alias. This traversal uses only
organizing links and does not resolve targets as affordance sources. Section 4 still
governs the separate source dependency graph.

A group association consists of the organizing plan's exact document identity and its local
`wot:refName`. A target MAY have more than one incoming link. When resolving a target
as an organized group, the caller MUST identify exactly one direct incoming link in the
validated graph. The processor MUST NOT infer the association from the target URI,
source manifest, or traversal order, or pass it to plans resolved as sources. When the
selected link's organizing plan declares rule processing, its root rules can supply
Form defaults under Section 8.1. The selected link's `wot:refName` supplies the `group`
address template variable independently of that declaration (Section 8.1).
The host MUST distinguish group associations even when two organizing plans use the same
local name. Standalone resolution has no group association.

**Proposed scope (open for Working Group decision):** Organizing links are plan-only
metadata. Ordinary view resolution validates the links' local syntax but does not follow
them, and removes them from the result. This draft does not admit a grouping-only envelope
that lacks the otherwise required manifest or affordances. Whether to admit such envelopes,
expose links between resolved views, or add organizing links to publication snapshot closure
remains open. Until snapshot bindings for organizing links are defined, a processor MUST NOT
follow them in snapshot composition or substitute a live organizing target.

### 3.2 Instantiating a Thing Model plan (proposed)

Ordinary resolution of a TM-kind plan produces a TM. In the proposed first version of
instantiation, the caller explicitly requests a TD from a TM-kind plan whose manifest
contains only ordinary TMs. The caller supplies an absolute `id` for the result and
identifies one exact corresponding TD revision for each manifest occurrence. Each TD
must be an ordinary TD and declare a `rel: "type"` link to the corresponding source TM.
A type link, a compatible version floor, or a similar display name alone does not
identify a corresponding TD revision.

For a selection with `wot:via` (Section 5.7), the caller also supplies a SHA-256 byte
digest for each component model revision after the manifest source and for each child TD
reached through a parent TD's `item` links. This version defines no snapshot binding for
these models and child TDs. Without a digest, instantiation fails.

These are inputs to a separate operation (Section 7.5), not new plan members, implicit
TM-to-TD conversion, or extensions to ordinary
[TD composition](../td-composition/spec.md#11-scope).

### 3.3 Compact shape validation

The [experimental projection-plan schema](projection-plan.schema.json) checks the JSON
shape of one compact serialization. It uses the member names shown in Section 3,
literal `Thing` or `tm:ThingModel`, and the compact marker `wot:projection`
with the intended context bindings. It checks the envelope, source entries, compact
references and predicates, the placement and lexical form of `wot:via` and
`wot:subject`, and locally checkable rule, named-block and address input
shapes. It checks for an affordance entry or a bulk-selection rule, not whether that
entry or rule contributes a usable affordance. It does not check operation-dependent
restrictions: it accepts `wot:via` and `wot:subject` placements in a TM-kind plan that
ordinary TM resolution rejects as `instantiation-required` (Sections 5.7, 5.8 and 7).
Two separate definitions apply to inputs, not to the plan itself (Section 5.7).
For a parent TD link carrying `wot:instanceOfDeclaration`, the schema checks the
`item` relation and a non-empty array of distinct strings with an IRI scheme.
For a parent TM, it checks the form of a `tm:optional` pointer to a component
declaration. Neither check verifies the referenced declaration.

A document using equivalent JSON-LD aliases or absolute IRIs may not match this schema.
A schema result does not establish whether another serialization is a valid plan, or
whether the asserted context bindings have the expected meaning. Processors identify the
marker and vocabulary terms by their expanded IRIs (Section 1.2). Processor checks
include source identity and uniqueness, selector classification and target matching
(including the verified source kind), component declarations, declaration correspondence,
optional declarations and occurrences, subject verification, template name lookup
and validation of its use,
organizer eligibility, equal-priority conflicts, version requirements, digest verification,
cycles, context handling, and ordinary TD/TM validation of definitions and results.

## 4. Source manifest

`wot:projects` is a non-empty ordered array. Every source entry MUST contain:

- `wot:sourceName`: a non-empty alias unique in the manifest;
- `href`: a URI reference to the source document; and
- `type`: the expected TD/TM media type, such as `application/td+json` or
  `application/tm+json`.

The order of entries is significant and MUST be preserved by a processor. The source `href`
is resolved against the plan's effective base URI. A processor MUST verify the retrieved
document's actual kind and MUST NOT infer its kind only from a URI suffix.

A source `href` MUST NOT contain a fragment, and no two manifest entries may resolve to the
same absolute URI. To identify the source of an explicit selector, a processor
resolves the reference against the plan's effective base URI, separates its fragment, and
matches the remaining absolute URI to exactly one resolved source `href`. The fragment is a
URI-encoded RFC 6901 JSON Pointer. For a selector with `wot:via`, the processor applies this
matching to the first component declaration instead of to the selector's reference
(Section 5.7). This matching rule makes the source manifest authoritative and prevents an
undeclared document from being used as a projection source.

A source entry MAY also contain:

- `wot:routing`: `source` or `projection`; `source` is the default;
- `wot:apply`: an optional non-empty array of rules for the imports from this
  entry, permitted only in a plan that declares rule processing (Section 5.6); a
  rule with a `form` effect is permitted only when `wot:routing` is
  `projection` (Section 8.1);
- `tm:minVersion` or `td:minVersion`: an optional floor for a TM or TD source,
  respectively, under the SemVer profile;
- an incremental compatibility-line selector and optional numeric floor under
  the versioned-reference proposal's supported deployment mapping;
- `wot:sourceDigest`: an optional digest pin in the form
  `sha-256:<64 lowercase hexadecimal digits>`;
- `wot:namePrefix`: an optional prefix applied to affordance names selected in bulk;
- `wot:selectAll`: a boolean indicating selection of every affordance in the source; and
- `wot:select`: an array of bounded selection predicates.

A source entry's `type` determines its target kind, not its version profile.
The provider contract MUST establish that profile before constrained source
selection; a processor MUST NOT infer it from the document's version string.
The [versioned-reference proposal][Versioned-reference proposal] defines the
permitted floor spellings and values, the SemVer TD major cap, and the explicit
line required for incremental sources. Requirements belong on the source entry,
never on an explicit affordance selector. A plan's own version and root line
MUST NOT supply source requirements. Live source selection and snapshot
composition follow the distinct
[resolution rules](../td-versioned-references/spec.md#6-resolution-semantics).

A source MAY itself be a projection plan. It is resolved before its affordances are selected.
The graph of projection plans MUST be acyclic.

The processor MUST verify every declared `wot:sourceDigest`, even for sources that do not
contribute to the resolved view. Verification precedes transforming a source or resolving
it as a nested projection plan. Compute SHA-256 over the exact source bytes as retrieved and
compare it to the declared value. The hexadecimal digest MUST be lowercase.
A pin written `sha-256:` followed by 64 lowercase hexadecimal digits names the
same SHA-256 digest as an xRegistry replay digest written `sha256:` followed by
the same digits. A processor comparing the two compares the algorithm and digits,
not the prefix spelling. The `wot:sourceDigest` syntax remains `sha-256:`.
The processor MUST NOT canonicalize or otherwise transform the bytes before
hashing. A mismatch MUST fail resolution as `pin-mismatch` and identify the source. If the source is provided
only as an already-parsed object and its original bytes are unavailable, the processor MUST
report `pin-unverified` for that source and MUST NOT complete resolution.
These outcome names describe failures; they do not define an error format. Checking an unused entry's
digest does not add a provenance link. A nested plan's digest pins its unresolved bytes,
not its resolved view or transitive sources.

The [versioned-reference rules for projection sources][Source digest processing]
specify how a digest combines with a version requirement and how a snapshot fixes
the selected revision. WoT-complete publication follows the
[publication model and acceptance contract](../td-versioned-references/spec.md#2-publication-model).

## 5. Selection

A reference directly on a member of `properties`, `actions`, or `events` is a projection
selector when its reference term is `td:ref` or `tm:ref` and its fragment is an RFC 6901
JSON Pointer into one of those affordance maps. The selector MUST be `td:ref` when the
declared source is a TD and `tm:ref` when it is a TM.
The verified media type and document kind of the declared source govern this check,
including for a nested plan. The kind of the selecting plan is not a substitute.

Without `wot:via`, the selector MUST identify exactly one declared manifest source
(Section 4). With `wot:via`, the first component declaration identifies the manifest
source and the selector identifies an affordance in the model selected by the last
declaration (Section 5.7). The selector's pointer
MUST contain exactly two decoded tokens: the matching affordance map and a non-empty
source member name. The selected affordance MUST exist. A kind mismatch, wrong category,
undeclared source, missing member, or a second reference term on the same selector
MUST fail resolution. The processor MUST NOT retry a failed selector as an ordinary
reference. The plan member key names the output affordance and need not equal the source name.
During instantiation, a selection with `wot:via` instead produces one affordance for each
component occurrence, named under Section 7.5.

A reference outside this selector domain retains its ordinary semantics where allowed.
In particular, references within a schema or event definition are not selectors. A member without a projection
selector is a local definition. An unmarked TD or TM does not use this selector algorithm.

For example, one TD plan can select
`"td:ref": "./pump.td.json#/properties/speed"` and
`"tm:ref": "./drive.tm.json#/properties/load"` from their respective manifest entries.
The second selection can appear in the resolved TD only if the result meets ordinary TD
requirements, including applicable Forms and security.

### 5.1 Explicit selection and annotations

An explicit selection names one affordance and can annotate it directly.
Alongside its selector reference, it MAY carry the following members:

- `title` and `titles`;
- `description` and `descriptions`;
- additional `@type` values;
- `forms` and `security` under the routing rules of Section 8;
- `wot:observe` on a property selector only (Section 5.5);
- `wot:via` on a `tm:ref` selector in a TM-kind plan (Section 5.7); and
- `wot:subject` (Section 5.8).

In a plan that declares rule processing, rules can supply the same annotations,
except `forms`, `security`, `wot:via` and `wot:subject`, to explicit, whole-source and
predicate selections
(Section 5.6). The explicit selection takes precedence for single-valued annotations;
additional `@type` values are combined. The separate `form` effect supplies defaults
under Sections 8 and 8.1, not a `forms` or `security` annotation.

An explicit selection MAY also carry a vendor-defined annotation whose key is a compact IRI
with a prefix bound in the plan's effective context. The expanded IRI MUST NOT be in a WoT
TD, WoT TM, or experimental projection namespace. The plan's root MAY carry such annotations as well: a
root annotation applies to the resolved Thing or Thing Model, while a selection annotation is
merged into the selected affordance. These annotations remain ordinary WoT extension members.
This proposal defines neither their meaning nor how a consumer uses them, and a processor
MUST preserve them through resolution.

Annotations MUST NOT restate a source affordance's data schema or override a standardized
TD, TM, or projection member. A view that appeared to change a source's type, unit, or range
would describe something the source does not offer. Additional `@type` values MUST NOT remove
source types or change the affordance's ordinary WoT kind. These limits do not apply to local
affordances, which are complete definitions.

Annotation IRIs are interpreted in the plan's effective context, not in the source's
context. Source-owned definition members retain their source's context. A vendor-defined
annotation is copied with its JSON value. Its prefix binding is retained on the resolved
affordance when the source's effective context does not bind that prefix. If the source binds
the same prefix to a different namespace, resolution MUST fail rather than change the meaning
of either document.

The selector's reference, `wot:observe` and `wot:via` are consumed during processing, not
copied as affordance annotations. `wot:subject` is handled under Section 5.8. Any `tm:ref`, `td:ref`, or other defined reference already present
in the source affordance is not another selector. It is retained and relocated by source
identity and original reference origin according to Section 7.

### 5.2 Whole-source selection

`wot:selectAll: true` selects every affordance in every category from that source.
Selecting a source with no affordances in a category contributes none from that category.
A source MAY provide `wot:namePrefix` to distinguish its bulk-selected names. The
resolved name is the prefix followed by the source name with its first Unicode code point
upper-cased. For example, source name `serialNumber` with prefix `device` becomes
`deviceSerialNumber`.

### 5.3 Predicate selection

`wot:select` is an array of filter objects. A filter object MAY constrain only:

- `wot:affordanceKind`: `property`, `action`, or `event`; and
- `@type`: one type IRI or an array of type IRIs.

A filter object MUST NOT carry any other member. The constraints in one filter object are
conjunctive. Multiple filter objects are disjunctive. When `@type` is an array, an affordance
matches only if it has every listed type. A predicate selects all matching affordances in the
source.

The predicate set is closed. It admits no pattern language, expression language, wildcard
syntax, or implementation-defined operator, so two implementations cannot disagree about what
a filter selects.

A `@type` filter MUST compare types by exact expanded-IRI membership, not by compact
spelling. A processor MUST NOT infer subclass relationships. A type filter compares ordinary
JSON-LD class IRIs; the shared definition of a class, not the presence of the tag alone,
gives it interoperable meaning.

### 5.4 Local affordances

A member of an affordance map without a projection-selection reference is a local affordance.
It is a complete definition validated under ordinary TD/TM rules, not an annotation. Its
schema, forms, security, context, and extension terms are owned by the plan.

If a local affordance and one or more imported selections have the same name in the same
category, the local definition replaces the imported selection in the resolved view.
Processors SHOULD report imported selections displaced by local definitions. Local
precedence is independent of manifest order.

### 5.5 Observation requests

An explicit imported property selector MAY carry `wot:observe` to request collection
intervals. In a plan that declares rule processing, a rule or named block (Section 5.6)
MAY carry the same member to request intervals for the retained imported properties it
matches, including those selected by a bulk rule. Observation requests apply only to
imported properties, not to local definitions, actions, or events. A rule that tests for
`action` or `event` MUST NOT supply `wot:observe`, directly or through a named
block. `wot:observe` MUST NOT appear
as a plan vocabulary member at any other location. Organizing plans do not supply
observation requests.

`wot:observe` is a JSON object that MAY contain only `samplingInterval`,
`publishingInterval`, and `wot:byProtocol`. Each interval value MUST be a non-negative
number in milliseconds. `wot:byProtocol` is an object keyed by absolute IRIs identifying
collection protocol bindings. Each override object MAY contain only the same two interval
members, with the same units and constraints. The effective request for each interval is
the first value present in this order:

1. The selector's override for the collection protocol binding, if known.
2. The selector's general request.
3. The override in matching rules on the source entry, if the binding is known.
4. The general request in matching rules on the source entry.
5. The override in matching rules on the plan root, if the binding is known.
6. The general request in matching rules on the plan root.

Protocol precedence applies within each level, not across levels: a source-entry
general request takes precedence over a plan-root protocol override. An override
for an unknown or different binding does not participate. For the applicable
binding, the processor checks all participating steps for conflicts, including steps
shadowed by a higher-priority value (Section 5.6).
If none of these supplies a value, there is no request for that interval. The collection
binding is the one used to acquire the source property, not the binding of the published
view. The host MAY revise requested intervals to match deployment or binding capabilities.
A request does not guarantee support or a particular delivery rate. Neither the request nor
the revised values are serialized into the resolved view by this mechanism; the processor
MUST consume `wot:observe` on selectors and in rules without changing the source
definition.

### 5.6 Apply rules

The root `@type` value `wot:applyRules` declares rule processing for one plan.
A projection-aware processor MUST reject the declaration outside a plan root. It MUST
reject `wot:apply`, `wot:templates`, `wot:namespace` or `wot:thingName`
in a plan whose root `@type` does not include the declaration. A processor that does
not support rule processing MUST report the declaration as unsupported and MUST NOT
return a resolved view. A processor MUST NOT apply rules, organizer `form` effects or
a processor default address template to a plan without the declaration.
The obsolete `wot:formTemplate` member and plan-root `wot:observe` are invalid.

`wot:apply` is a non-empty array of rule objects on the plan root or on a source
entry. A rule on a source entry applies only to the imports from that entry. A root
rule applies across entries. Each rule contains an effect, a `template` member, or
both, and MAY contain tests:

| Member                                                                          | Meaning                                                                    |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `wot:affordanceKind`                                                            | Test for `property`, `action`, or `event`                                  |
| `match`                                                                         | Object containing only an `@type` test, compared as in Section 5.3         |
| `template`                                                                      | Non-empty string naming an effect block in the plan's root `wot:templates` |
| `@type`                                                                         | Additional types, distinct from the test in `match`                        |
| `title`, `titles`, `description`, `descriptions` and vendor-defined annotations | Values permitted for an explicit selection (Section 5.1)                   |
| `wot:observe`                                                                   | Observation request for properties (Section 5.5)                           |
| `form`                                                                          | Form defaults for a TD result (Section 8.1)                                |

`wot:templates` is a non-empty object whose non-empty keys name non-empty effect
blocks. A block contains only effects from the table. It has no effect until a rule
references it. The processor MUST compare names by code point. It MUST reject an
unknown name, a test or `template` member inside a block, a rule with neither an
effect nor a `template` member, and a member not listed in the table. A referenced
block and a rule's own effects contribute at the same priority. The annotation limits
of Section 5.1 apply to rule effects. A rule MUST NOT set `forms`, `security` or
`wot:routing`.

The processor applies rules to the imported selections retained under Section 6, after
name prefixing and local replacement, using the source entry of each retained selection.
A rule does not select an affordance, change its name or provenance, or annotate a
local definition or a dropped selection. The processor evaluates tests against the
source affordance before any selector or rule annotation is added; for a nested plan,
against the affordance in that plan's resolved view. It expands the classes in `match`
in the plan's effective context and the source classes in the source's context. A rule
matches when all its tests match. A rule without tests matches every retained import
in its scope. Rules and named blocks MUST NOT contain `wot:via` or `wot:subject`.

For each single-valued annotation, the processor uses the first assignment in this
order: the explicit selection, matching rules on the source entry, matching rules on
the plan root, the source definition. Additional `@type` values are combined by set
union. At one priority, equal assignments coalesce, and unequal assignments to the same
single-valued annotation, observation interval or `form` member of the same affordance
MUST fail resolution. The processor MUST check every applicable priority for conflicts,
even when a higher-priority assignment determines the result. For observations, general
requests and applicable protocol overrides occupy separate priorities (Section 5.5).
The processor compares whole JSON values without merging objects.
The result MUST NOT depend on rule order or JSON member order.

**Informative example.** An oven TD has two observable properties, `chamberTemp` and
`doorOpen`, and an action, `reset`. Only `chamberTemp` has the source class
`https://example.org/ontology/ConditionSignal`. The following plan fragment omits the
context, `id`, `wot:scenario` and the host's security:

```json
{
  "@type": ["Thing", "wot:projection", "wot:applyRules"],
  "wot:thingName": "oven1",
  "wot:templates": { "fast": { "wot:observe": { "samplingInterval": 250 } } },
  "wot:projects": [
    {
      "wot:sourceName": "oven1",
      "href": "./oven.td.json",
      "type": "application/td+json",
      "wot:routing": "projection",
      "wot:selectAll": true,
      "wot:apply": [
        { "form": { "href": "https://edge.example/{thing}/{affordance}" } },
        { "wot:affordanceKind": "property", "form": { "contentType": "application/json" } },
        {
          "wot:affordanceKind": "property",
          "match": { "@type": "https://example.org/ontology/ConditionSignal" },
          "template": "fast"
        }
      ]
    }
  ]
}
```

| Source affordance | Form `href`                              | Form `contentType` | Sampling interval request |
| ----------------- | ---------------------------------------- | ------------------ | ------------------------- |
| `chamberTemp`     | `https://edge.example/oven1/chamberTemp` | `application/json` | 250 ms                    |
| `doorOpen`        | `https://edge.example/oven1/doorOpen`    | `application/json` | None                      |
| `reset`           | `https://edge.example/oven1/reset`       | Not supplied       | Not applicable            |

The request belongs to the property, not to the form. A second rule on the same entry
that requests 500 ms for `chamberTemp` conflicts with `fast`, and resolution fails in
either rule order.

### 5.7 Component occurrence paths

`wot:via` lets an explicit selection in a TM-kind plan name an affordance that a parent
Thing obtains through one or more components. It is permitted only on a `tm:ref`
selector in a member of `properties`, `actions`, or `events`. It is not permitted on
bulk selections, predicates, rules, named blocks, local definitions or a TD-kind plan.
Its value is a non-empty JSON-LD `@list` of absolute IRI references. In compact form,
the context lets authors write it as a JSON array; the order is significant.

Each `wot:via` entry identifies one component declaration: a `tm:submodel` link object
in an exact TM revision, using an RFC 6901 JSON Pointer such as
`https://models.example/cell/1.0.0.tm.json#/links/0`. The first entry identifies a
declaration in a TM declared in the source manifest; that TM is the revision resolved and
verified for its manifest entry. Each following entry identifies a declaration in the model
revision selected by the previous declaration under the versioned-reference rules. A model
after the manifest source is exact only when a caller-supplied SHA-256 digest verifies the
bytes used (Section 3.2). The selector's `tm:ref` identifies an affordance in the exact
model revision selected by the last declaration.

This is the only exception to the rule that a selector's reference identifies a manifest
source (Section 5). The manifest still determines the root source and its requirements; the
component declarations determine where the final model comes from. A processor MUST check
that each authored entry is an absolute IRI before JSON-LD expansion, because expansion
resolves a relative reference against the document base. A processor MUST
verify every declaration and selected model revision. It MUST reject a reference that is
not absolute, does not identify a `tm:submodel` link object, crosses to a model not selected
by the previous declaration, repeats a model revision on the declaration path, or cannot
be pinned.

`wot:via` requires instantiation (Section 7.5). It describes concrete component
occurrences, which an ordinary TM cannot represent as separate affordances. Ordinary TM
resolution MUST reject a plan containing `wot:via` as `instantiation-required`. A processor
that does not support component paths MUST fail, report `wot:via` as unsupported and return
no result. It MUST NOT ignore the member or process the selection as if it were absent.

**Declaration correspondence.** A parent TD can state which component declarations
the target of an `item` link fulfils. Such a link MAY carry `wot:instanceOfDeclaration`.
Its value is a non-empty set of absolute IRI references. In compact form, the context
lets authors write it as a JSON array; the order is not significant. Each entry
identifies one component declaration in the same form as a `wot:via` entry: a
`tm:submodel` link object in an exact TM revision, using an RFC 6901 JSON Pointer.

The entries identify declarations in the parent model. For the first declaration of a
path, the parent model is the TM resolved and verified for the manifest entry. For each
following declaration, it is the model revision selected by the previous declaration.
A processor MUST check that each authored entry is an absolute IRI before JSON-LD
expansion. During instantiation, it MUST verify every entry of each `item` link it
examines against the pinned parent model. It MUST fail instantiation if an entry is not
absolute, does not identify a `tm:submodel` link object in that model revision, or
cannot be pinned. Section 7.5 defines how the correspondence affects matching. The
member describes the parent TD; it is not a plan member and does not change ordinary
TD processing.

**Optional declarations.** TD 1.1 defines `tm:optional` for interaction affordances.
For instantiation with `wot:via` only, this proposal allows the input TMs of
Section 3.2 to list component declarations in `tm:optional` in addition to
interaction affordances. A Thing Model that uses such an entry does not validate
against the TD 1.1 Thing Model schema. A component declaration is optional only
when the parent TM lists the JSON Pointer of its `tm:submodel` link object, such as
`/links/0`, in `tm:optional`. Every other declaration is required. Section 7.5
defines the effect of a missing occurrence.

**Informative example.** A cell model has a `tm:submodel` link at `/links/0` to a robot
model. The robot model has a `tm:submodel` link at `/links/1` to an axis model, and the
axis model has a `position` property. The following TM plan selection names that property
for every axis of every robot in a cell. The model URIs are illustrative exact revisions:

```json
{
  "properties": {
    "axisPosition": {
      "tm:ref": "https://models.example/axis/1.0.0.tm.json#/properties/position",
      "wot:via": [
        "https://models.example/cell/1.0.0.tm.json#/links/0",
        "https://models.example/robot/1.0.0.tm.json#/links/1"
      ],
      "wot:subject": "urn:example:cell:1"
    }
  }
}
```

Instantiation follows `item` links from the cell TD to robot TDs, then from each robot TD
to axis TDs. With two robots and three axes on each, it emits six affordances. Each has its
own `wot:resolvedFrom`; `wot:subject` states that each describes the cell.

The cell TD can state that a robot TD fulfils the declaration at `/links/0` of the cell
model. This correspondence is required to match the robot TD when two declarations of
the cell model select the same robot model revision:

```json
{
  "links": [
    {
      "rel": "item",
      "href": "https://things.example/robot-1.td.json",
      "type": "application/td+json",
      "wot:instanceOfDeclaration": ["https://models.example/cell/1.0.0.tm.json#/links/0"]
    }
  ]
}
```

### 5.8 Subjects

`wot:subject` states the Thing that an imported affordance describes in a TD result. In the
plan grammar defined by this proposal, it is permitted only on an explicit imported selection
of any affordance kind. An extension can also permit it on outputs that the extension defines,
as described at the end of this section. Its value MUST be an absolute IRI. A processor MUST
check that the authored value is absolute before JSON-LD expansion, because expansion resolves
a relative reference against the document base. A subject does not change the Thing that
serves the interaction, the source provenance or the routing of the selected affordance.

A processor MUST verify an explicit subject before using it. It is valid only when it equals:

- the absolute `id` of the exact, pinned original source TD that supplied the selected
  affordance, through any nested plans; or
- during instantiation with `wot:via`, the absolute `id` of the root TD or a child TD in the
  verified occurrence path for that affordance.

An unpinned source TD cannot verify a subject. Whether a selection can carry a subject
depends on the result kind and the operation, not only on the selector:

- In ordinary resolution of a TD-kind plan, the processor verifies the subject against the
  source TD. A `tm:ref` selector in a TD-kind plan is permitted (Section 5), but its TM
  source does not identify a concrete Thing, so an explicit subject on that selection fails
  verification.
- Ordinary resolution of a TM-kind plan produces a TM. It MUST reject `wot:subject` as
  `instantiation-required` (Section 7, step 1). This does not change which sources a
  TM-kind plan may otherwise select.
- Instantiation (Section 7.5) verifies an explicit subject on a TM-kind plan against the
  corresponding TD revision or the verified occurrence path. A plan that instantiation
  cannot process, such as one whose manifest contains a TD (Section 3.2), fails
  instantiation.

An invalid or unverifiable explicit subject MUST fail processing. A selection that cannot be
verified never gains a subject by falling back to a default or to another source. The
processor MUST retain a verified explicit subject on the resolved affordance as `wot:subject`.

A selected source affordance can already carry `wot:subject`, for example when it comes from
a resolved nested plan. That member is part of the copied definition and is retained. An
explicit subject on the selection MUST then equal it; otherwise, processing MUST fail.

When neither the selection nor the source affordance supplies a subject, the resolved
affordance has no subject member. That is valid unless an extension or operation needs a
subject. A subject is needed only when the specification of that extension or operation
requires one for the affordance. No operation in this proposal requires one. When a subject
is needed, the processor supplies a default to that extension or operation; it does not add
the default to the affordance. The default is the absolute `id` of the exact, pinned original
TD that supplied the affordance. If that TD is unpinned, has no absolute `id`, or is
ambiguous, the processor MUST fail rather than infer a subject. A processor MUST NOT use a TM
source, a projection plan, a resolved view, a title or a link target that is not part of the
verified path as a default.

An extension that defines its own outputs MAY allow `wot:subject` on those outputs. This
proposal defines no output vocabulary. The rules in this paragraph apply only to outputs
defined by such an extension. The extension defines where an output subject appears and to
which output each assignment applies. A per-output subject MUST satisfy the same validity
rules. This proposal fixes three priorities. For an output, the subject is taken from the
first of: the output's subject, the affordance's subject, then the default. Different valid
values at different priorities are overrides, not conflicts. Two unequal output subjects for
the same output MUST fail.
An output subject does not change the subject retained on the affordance.

A processor that does not support subjects MUST fail, report `wot:subject` as unsupported
and return no result. It MUST NOT discard the member.

## 6. Deterministic conflict resolution

The source manifest order is the first selection-order key. Within a source, explicit
selections precede bulk selections (whole-source and predicate selections). Within each
group, categories are ordered `properties`, `actions`, `events`. Within a category,
selections are ordered by Unicode code point using the name they will have in the resolved
view; ties are ordered by the source affordance name.

The first imported selection of a given view name and category is retained. Later imported
selections of that same name and category are dropped; processors SHOULD report the
displacement. After imported selections are resolved, local affordances with colliding names
replace the imported selection. A local definition never replaces another local definition:
duplicate local names are invalid under ordinary TD/TM rules.

These ordering rules MUST NOT depend on JSON object member order, retrieval completion order,
or processor scheduling. A conforming processor MUST produce equivalent affordance
membership for equivalent plans and source representations.

## 7. Resolution and dependency closure

Ordinary resolution produces a TD or TM whose kind is determined solely by the projection
envelope's ordinary root kind. A source may be a TD, TM, or another projection plan; each
copied affordance and dependency MUST be representable in the resolved envelope, or
resolution fails during final validation.

Resolution MUST:

1. Validate the marked envelope and projection grammar. For a TM result, reject
   `wot:via` and `wot:subject` as `instantiation-required` (Sections 5.7 and 5.8).
2. Resolve and validate every source, apply its profile-specific requirement, and verify
   any declared source digest.
3. Recursively resolve source projection plans depth-first while detecting cycles.
4. Identify explicit, bulk, and predicate selections.
5. Apply deterministic imported-selection precedence and local-definition precedence.
6. Copy each selected definition with permitted annotations, apply any declared rules
   (Section 5.6), verify any subject (Section 5.8), derive any observation requests for
   retained properties, and obtain any
   host-supplied forms and security, including forms generated using address templates
   (Section 8.1).
7. Close known local dependencies of selected definitions.
8. Resolve form URIs, relocate defined references, preserve contexts and security, and record
   provenance.
9. Remove projection-only members, the projection marker and the rule-processing declaration.
10. Validate the completed ordinary TD or TM.

Resolution is atomic. Failure at any step MUST produce an error and no partial resolved
document. A source-routed executable TD affordance MUST have non-empty source forms, and a
projection-routed affordance MUST receive actual host forms.

Resolution MUST copy the plan's root `version` member, if present, unchanged to the
resolved TD or TM. It MUST NOT derive the version from source revisions. The same
plan can resolve to different content when a source changes, so the copied version
does not identify the content of a resolved view. A publisher that publishes a
resolved view as a revision MUST set its `version` under the version profile of
the receiving sequence.

### 7.1 Dependencies and references

A processor MUST carry the known document-local dependencies required to interpret selected
affordances. These include referenced reusable schemas or data type definitions, required
URI-variable declarations, security definitions, and other TD/TM-defined dependencies.
Carried support definitions MUST NOT replace selected or owner definitions. A dependency
reference MUST target the definition copied for its source, never a same-named definition
owned by another source.

Supporting definitions MUST be carried without schema overrides. Each merged subtree retains
its owner and original location. A projection-owned form's URI variables, response schemas,
and semantic context belong to the projection owner, even when a source declares the same
names. Source-owned data and security definitions retain source ownership.

The processor MUST maintain a mapping from source-document identity and canonical JSON
Pointer to output pointer. An already selected identical dependency is reused under its
selected output name. Otherwise, the processor allocates a support name deterministically
without replacing an existing selection or owner definition. A support name can retain a
free source name. On collision, the processor uses
`q:d:<B64u(sourceName)>:<B64u(sourcePointer)>`, adding the first unused positive numeric
suffix where an authored name already occupies that spelling. B64u is unpadded base64url of
the exact UTF-8 bytes. Closure traversal MUST use code-point order for object members and
preserve the order of source arrays. Required source URI variables can be carried at the
affordance scope, where same-named variables from different sources remain distinct.

The processor MUST distinguish definitions by expanded identity and context-resolved facts,
not by lexical prefixes alone. A data type definition is reused only when its expanded
identifier and context-resolved facts agree. It MUST preserve literal values and opaque
metadata; dependency
discovery and reference relocation MUST NOT search or rewrite values such as `const`,
`default`, `enum`, or `examples`, or opaque extension payloads.

The exact closure of WoT-defined dependencies and handling of extension-defined references
requires further specification. An implementation MUST NOT rewrite unknown extension values
as though they were URI references.

The [semantic resource path proposal](../wot-semantic-paths/README.md) describes how
source-relative model references in carried schemas could preserve their original meaning.
The [model declaration proposal](../wot-model-declarations/README.md) distinguishes a
carried member's model correspondence from its import provenance.

### 7.2 Provenance

Every imported affordance in the resolved view MUST retain provenance identifying its source
document and original affordance definition pointer. The proposed member
`wot:resolvedFrom` carries a URI reference to that original definition. A relative
provenance reference MUST be resolved against the original source document URI before the
definition is moved. Digest verification alone does not add a provenance link for an
unused source.

An affordance already carrying provenance retains that original provenance through
subsequent projection resolution. An intermediate bulk plan is not substituted for an
original definition that is absent from that plan's stored body. Local affordances MUST NOT
receive synthetic provenance.

The [composed-properties proposal](../wot-composed-properties/README.md#retained-input-pins)
explores carrying verified contributing source pins as result links. Those links would
record exact input bytes, not replace per-affordance provenance or the publication
snapshot's bindings. They are not members of the experimental projection context.

### 7.3 URI references and forms

References whose meaning depends on a containing document's location MUST be resolved
against their original owner and location before the referenced content is moved. References
to definitions copied into the resolved document MUST target the mapped output location.
Only defined reference-bearing terms and terms explicitly defined as IRI-valued may be
relocated.

With `source` routing, the resolved view MUST carry an absolute `href` for every carried
form and MUST NOT declare a root `base` that changes its meaning.

**Proposed precedence (open for Working Group decision):** For a carried form with a
relative `href`, use the source's authored `base` when present, otherwise a
deployment-supplied base for that source occurrence when configured, otherwise the
source document URI (its retrieval URI for a retrieved source). The deployment base
therefore takes precedence over the retrieval URI only when the source has no authored
`base`; without a deployment base the existing document URI fallback applies. A configured
base selected by this rule MUST be usable as an absolute URI base under RFC 3986. If the
selected base is unusable, or no base is available, the processor MUST reject the relative
`href`.

The deployment base is a resolution input associated with the exact source selected at that
manifest occurrence, not an authored plan or source field. It MUST NOT change an absolute
`href`, a projection-owned form, the source's identity or revision, or the original
owner and origin used for any other reference, including `td:ref`, `tm:ref`, and
`wot:resolvedFrom`.
When the processor uses a deployment-supplied base, it MUST record that base as provenance
on the form (`wot:resolvedFormBase`). It MUST retain that provenance
if the resulting absolute form is later carried into another view. It MUST NOT add this
provenance when using the authored `base` or source document URI, or when no base is needed.
The base and resulting `href` MUST NOT contain credentials, including URI user information.
The processor MUST reject credential-bearing inputs without disclosing credentials in
the resolved view, provenance, or error details. Authentication material is supplied
separately under Section 8.

**Informative example.** A pump TD retrieved from
`https://catalog.example/descriptions/pump.td.json` has no authored `base`.
One of its properties has the following form (other members omitted):

```json
{
  "href": "./properties/pressure",
  "op": "readproperty"
}
```

Without a deployment-supplied base, the retrieval URI is the fallback:

```json
{
  "href": "https://catalog.example/descriptions/properties/pressure",
  "op": "readproperty"
}
```

With `https://gateway.example/devices/pump/` as the deployment-supplied base,
the carried form keeps the same `op` and records the base it used:

```json
{
  "href": "https://gateway.example/devices/pump/properties/pressure",
  "op": "readproperty",
  "wot:resolvedFormBase": "https://gateway.example/devices/pump/"
}
```

With `projection` routing, the selected affordance's forms are served by the projection
endpoint. For a TD result, the host MAY generate forms for an explicit selection that
omits forms under Sections 8 and 8.1; it MUST supply forms for bulk and predicate
selections. On authored forms, Section 8.1 fills only permitted address omissions.
An expanded template `href` MUST already be absolute; other projection-owned form
`href` values are resolved against the plan's effective base.

### 7.4 Context preservation

The resolved root retains the plan's effective JSON-LD context. Each imported subtree
retains the effective ordered, local, and term-scoped context of its original owner. Source
data and security definitions retain source contexts. Plan-owned forms and their dependencies
retain the plan's context.

Compact prefix spelling alone does not establish namespace identity. Equal prefix spellings
in different owner scopes are not by themselves a conflict. Selection predicates
and reference comparisons MUST use expanded semantic identities. A processor MAY serialize
scoped context differences or equivalent deterministic namespace-qualified names, provided
that it preserves opaque lexical values and the original context interpretation.

### 7.5 Instantiation processing (proposed)

The first version is a standalone operation over the original TM-kind plan, not a
conversion of its resolved TM. Resolve each original TM source and check its authored
floor, line, and digest as applicable. Verify the designated TD revision separately.
Its applicable type link must identify the original source TM and accept the selected TM
revision under the [versioned-reference rules][Versioned-reference resolution].
If either revision or the correspondence cannot be verified, reject instantiation.

Apply the plan's explicit, whole-source, and predicate selections to the original TM
revisions. For each selected affordance without `wot:via`, require a counterpart at the
same JSON Pointer in the corresponding TD revision. Reject missing counterparts, including renamed or
moved affordances. Do not select additional TD affordances or infer matches from titles
or types. Use the TD definitions with the original output names and Section 6
precedence. Retain the plan's annotations and local definitions where valid for a TD.
Verify each explicit subject against the corresponding TD revision (Section 5.8).
Preserve source ownership and apply Section 8 to routing and security.

For each selection with `wot:via`, start with the corresponding TD revision of its manifest
source as the only parent. For each declaration in order, examine each current parent's
`item` links. TD 1.1's default recommendation for TMs with components is to generate one TD
for each composed model and link it from the parent TD; other strategies are permitted. This
proposal relies on that strategy and finds occurrences only through `item` links.

Before matching an `item` link that carries `wot:instanceOfDeclaration`, the processor
MUST verify every entry as specified in Section 5.7. For each declaration named by the
link, the processor MUST verify the selected model revision against the caller-supplied
digest (Section 3.2) and check that the target TD's applicable type link accepts that
exact revision. If any check fails, the processor MUST fail instantiation atomically.
This applies even if the declaration is optional or outside the selected path, or if
another entry on the same link passes verification.

An `item` link matches the current declaration only when its target is a caller-pinned
TD whose applicable type link accepts the exact model revision selected by that
declaration, and one of the following applies:

- The link carries `wot:instanceOfDeclaration`, and one of its verified entries has the
  same absolute IRI string as the `wot:via` entry for that declaration (Section 5.7).
- The link carries no `wot:instanceOfDeclaration`, and that model revision is selected by
  no other declaration of the parent model.

A verified link that names only other declarations does not match the current declaration,
even when its target accepts the selected model revision. A matching TD becomes a parent for
the next declaration. The processor MUST NOT infer a match from an `instanceName`, title,
type annotation or similar name, or from a separate TD-composition relation.

For each parent, the processor MUST order matching child TDs by their absolute `id` in Unicode
code-point order. The resulting path order is deterministic. At the end of the path, apply
the ordinary counterpart rule above to the final child TD. The selected occurrence emits one
imported affordance. Its name is `q:o:<B64u(selectorName)>:<B64u(id1)>.<B64u(id2)>...`,
where `selectorName` is the plan member key and the IDs are the child TD IDs on the path.
B64u is unpadded base64url of the exact UTF-8 bytes; the period cannot occur within a
segment. If that name collides with any other affordance name, instantiation MUST fail.
The processor does not add a numeric suffix. The affordance carries `wot:resolvedFrom` for
the final TD affordance. The processor consumes `tm:ref` and `wot:via`. It verifies an
explicit selection subject separately for each occurrence against that occurrence's path
(Section 5.8). The subject must be valid for every occurrence; otherwise, instantiation fails.

The processor MUST fail instantiation atomically when a required declaration has no match
for a parent, the verified bindings are incomplete or conflicting, a child is reached twice
in one path or through two different paths for one selection, a TD has no absolute `id`, a
link or model is not pinned, a type link is ambiguous, or a configured limit is exceeded.
When an optional declaration (Section 5.7) has no match for a parent, that parent has no
occurrence of the declaration. Selections through that declaration produce no affordance
for that parent. An `item` link whose target cannot be retrieved, pinned or verified is a
failure, not a missing occurrence.

The host MUST configure finite limits for path length and the number of
occurrence expansions; this proposal does not define minimum values. Outside the TD, the
host records the digests of the links' target TDs and models used for each occurrence so that the
same result can be reproduced.

The caller or host supplies any TD completion data not already provided by those
definitions and routing rules, including any required forms and security for local
affordances. Use the caller-supplied result `id` and validate the complete ordinary TD.
If an annotation or definition cannot be carried or completed under TD rules, report an
error without returning a partial TD.

This version does not instantiate nested plans or substitute TDs for snapshot-bound
TMs. A TM digest or exact revision binding applies only to the original TM. Do not
reuse it as a TD pin, discard an incompatible pin, or fall back to a live revision.
How to record and replay TD correspondences in a snapshot, match renamed affordances,
instantiate nested plans, and represent caller-supplied completion data remains open.

## 8. Routing and security

`wot:routing` is declared per source and has the value `source` or `projection`. The
default is `source`.

Under `source` routing, an imported affordance uses the source's endpoint and effective
security. A source-routed selection MUST NOT carry its own `forms` or `security` annotation.
If it does, the plan is invalid; a processor MUST report the error rather than ignore those
members. Complete local affordances are not subject to this restriction.

Under `projection` routing, the projection host serves the imported affordance. An explicit
selection MUST provide its forms and security, unless the plan declares rule processing,
the selection omits forms for a TD result, and the host generates them under Section 8.1
and applies the plan's security. Filling
a permitted address omission in an authored form is not form generation and does not
change its operations or security. For bulk or predicate selection, the host supplies forms
and security during resolution. Projection-owned forms and their references use the
plan's context and base, subject to the context and expansion rules of Section 8.1.

A source form MUST NOT inherit credentials or security defaults from the plan. The processor
MUST preserve the form's effective security according to the applicable TD/TM rules,
including any inherited source-level security. It MUST NOT invent or weaken a security
policy; a missing, cyclic, or contradictory security dependency MUST fail resolution.
An absent source security declaration is not permission to manufacture anonymous access.
Every carried executable form MUST state its own qualified effective security. Under
`projection` routing, only explicitly authored or host-supplied forms use the qualified plan
security; a source form MUST NOT be reused with plan credentials.

Source-owned security definitions are qualified in the result as
`q:s:<encoded-source-name>:<encoded-scheme-name>`. Plan-owned security definitions use
`q:p:<encoded-scheme-name>`. Encoding operates on exact UTF-8 bytes, leaves only RFC 3986
unreserved characters unchanged, and percent-encodes all other bytes with uppercase
hexadecimal digits without Unicode normalization. All references, including nested security
combinations and issued-token references defined by WoT vocabularies, MUST be rewritten
consistently. Identical repeated references reuse one definition; contradictory definitions
MUST fail resolution.

Each qualified source-owned security definition in the result MUST carry
`wot:resolvedFrom` identifying the original document with the definition's
JSON Pointer as the URI fragment (RFC 6901). When copying a definition from a nested plan
result, the processor MUST retain valid original provenance rather than replace it
with the intermediate document or its qualified name. The processor MUST use the
known source identity and original location, not infer either from a display name.

The processor MUST NOT add source provenance to plan-owned security definitions.
Recording provenance MUST NOT change the effective security or disclose credentials
in the reference or diagnostics. If the processor cannot establish the original
location or cannot identify it without disclosing credentials, it MUST report a
resolution error.

Retrieval authorization for the plan and sources is distinct from the security needed to
interact with affordances. Retrieval credentials MUST NOT be copied into the resolved
document.

### 8.1 Address templates

A `form` effect (Section 5.6) supplies defaults for the forms the host supplies for a TD
result. A processor MUST reject `wot:namespace`, `wot:thingName` and any `form` effect
in a TM plan, including in an unused or referenced named block. The host still chooses
the operations and applies the plan owner's security
under Section 8, and MUST serve the generated forms. Template expansion does not select,
modify, or weaken that security.

`form` is a non-empty JSON object. Its `href` is a URI template and its `address` is a
protocol address template. Other members are constant form members. A processor MUST
reject a `form` effect that contains `op`, `security`, `scopes` or a projection
vocabulary term, and MUST reject a `form` effect in a rule on a `source`-routed entry,
including an effect supplied through a named block.
Source-routed forms are outside `form` processing, including for matching root rules.
For an authored form, the processor preserves every explicit member and uses the
precedence below only to fill an omitted address (`href` or the binding's address member)
where the binding permits the omission. It MUST NOT add other default members to an
authored form.

When it generates forms for retained projection-routed selections, including bulk and
predicate selections, or fills a permitted address omission, the processor MUST take each
template member from the first of these that supplies it:

1. The explicit selection's form or the host's form.
2. Matching rules on the source entry that supplied the selection.
3. Matching rules on the root of the plan being resolved.
4. Matching `form` effects from root rules of the selected direct organizer (Section 3.1),
   only when resolving the plan as an organized group and the organizer declares rule
   processing. Its rules use its own named blocks; no other organizer or ancestor
   supplies defaults.
5. The processor default.

The processor checks applicable defaults for equal-priority conflicts under Section 5.6
before choosing a value. It copies constant members without expansion and interprets
them in the effective context of the plan that authored them (Section 7.4), including
the organizer's context for organizer defaults. Organizer tests likewise use that
organizer's context for `match`; template variables still use the values below.
A binding that supports `address` specifies the form member that
receives it, its level separator and its address constraints.

`href` and `address` MAY contain only literal text and single-variable expressions of the
form `{name}`, with the names below. `href` uses Level 1 of
[RFC 6570](https://www.rfc-editor.org/rfc/rfc6570). The binding defines the literal text
permitted in `address`. Each value is a non-empty Unicode string. An expression whose value
is unavailable MUST fail resolution.

| Variable     | Value                                                                       |
| ------------ | --------------------------------------------------------------------------- |
| `namespace`  | `wot:namespace` on the target plan root, or the host's input when absent    |
| `thing`      | `wot:thingName` on the target plan root; never derived from `id` or `title` |
| `source`     | The `wot:sourceName` of the selected manifest entry                         |
| `group`      | The `wot:refName` of the selected direct organizing link (Section 3.1)      |
| `affordance` | The affordance's resolved name, after selection and name prefixing          |
| `kind`       | `property`, `action`, or `event`                                            |

For `href`, the processor MUST apply simple string expansion (RFC 6570, Section 3.2.2),
including percent-encoding, and the result MUST be an absolute URI. The processor MUST NOT
use a base to make a relative expansion absolute. For `address`, the processor MUST insert
the exact code points without percent-encoding or Unicode normalization. It MUST reject the
binding's level separator in any variable except `namespace`, where the separator divides
non-empty levels. It MUST fail resolution if the binding defines no `address` mapping or
the expanded address violates that mapping.

For example, a plan with `"wot:thingName": "pump1"` and the root rule
`{ "form": { "href": "https://gateway.example.org/{group}/{affordance}", "address": "plant/{thing}/{affordance}" } }`,
resolved through an organizing link whose `wot:refName` is `condition`, expands for the
bulk-selected property `pumpSpeed` to the `href`
`https://gateway.example.org/condition/pumpSpeed` and, for a binding that supports
`address`, to the address `plant/pump1/pumpSpeed`.

Within one resolved view, a generated `href` that identifies the same interaction as a
form of a different affordance with the same effective operation MUST fail resolution.
Compare each effective `op` separately, including any default under ordinary TD/TM rules.
For a binding with a separate protocol address, the processor MUST compare the effective
endpoint and concrete address across all forms, including authored forms, regardless of
operation. A match between different affordances MUST fail resolution unless the binding
distinguishes their targets on a shared channel. Several forms of one affordance MAY share
an address.

The processor MUST omit `wot:applyRules`, `wot:apply`, `wot:templates`,
`wot:namespace` and `wot:thingName` from the resolved view and emit only the
concrete results of expansion. Outside the resolved view, the processor records the host
namespace it used, the effective processor defaults, the selected organizing link and the
host forms needed to reproduce the result. Reconstruction uses those records, not the
host's current defaults.

## 9. Source changes and security considerations

Resolving a projection again may produce a different result if a source changes. A source
digest pins the exact source bytes. A source requirement constrains compatibility and
revision selection as described in Section 4. A publication snapshot also fixes the
dependency bindings and their metadata. The bound revisions still need to meet the source
requirements. This proposal does not define notifications or continuous synchronization.

Projection-aware processors may retrieve multiple documents using author-supplied URIs.
Implementations SHOULD apply safe-fetching policies for allowed network destinations,
redirects, response size, retrieval time, and recursive resolution. The detailed policy and
limits require review with WoT processing guidance.

Resolved views may reveal a combined set of affordances from multiple documents. Authors
and processors should consider whether this combined view discloses information to consumers
who would not otherwise receive the individual sources.

## 10. Example

The example in Section 3 selects properties of a pump by predicate and adds a title and
an RDF class to the explicitly selected `pumpSpeed` property. Its `viewStatus`
property is local to the projection plan. Resolution imports selected source definitions,
applies the permitted annotations, preserves each source's forms and security under
source routing, retains provenance for imported properties, and combines them with the
complete local property definition.

The result is an ordinary TD, because the plan's root type includes `Thing`. It has no
projection marker, source manifest, or unresolved selectors. The source documents are
unchanged.

## 11. Open issues

1. Review the experimental vocabulary before any standards assignment; define an
   explicit migration if a different namespace or term set is adopted.
2. Complete semantic validation beyond the compact schema, including selector
   classification, source and target matching, and validation of incomplete selections.
3. Complete the list of known document-local dependencies and extension reference rules.
4. Define how the host chooses operations and other binding metadata for generated
   forms, and the forms it supplies when no `form` effect applies (Section 8.1). Review
   whether both routing modes preserve TD/TM security semantics.
5. Define safe-fetching requirements and limits for recursive plan resolution.
6. Determine what implementation and interoperability evidence is needed before adoption.
7. Decide how instantiation handles renamed affordances, nested plans, snapshot
   bindings and incompatible pins, and how the caller supplies TD completion data.
8. Define snapshot bindings for component models and child TDs reached through component
   paths. Until then, instantiation with `wot:via` requires a caller-supplied digest for
   each of them (Section 3.2).

[Versioned-reference proposal]: ../td-versioned-references/spec.md#3-vocabulary-and-json-ld-context
[Versioned-reference resolution]: ../td-versioned-references/spec.md#6-resolution-semantics
[Source digest processing]: ../td-versioned-references/spec.md#82-wot-projection-plans
