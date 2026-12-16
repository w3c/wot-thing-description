# LinkML schemas of the Thing Description

These schemas define the vocabulary of the next TD version (`td-next`): its classes, its terms, their types and which
of them are mandatory. They are written in [LinkML](https://linkml.io/linkml/), a YAML language for data models.

Every term is defined here once. The specification tables, the JSON Schema, the JSON-LD contexts, the ontologies, the
SHACL shapes and the class diagrams are generated from these files, so a change is made in one place. To change the TD
vocabulary, change a schema here. Do not edit a generated file.

## The schemas

Each vocabulary schema is named after the prefix of its vocabulary.

| File                          | Vocabulary                      | Prefix       | Namespace                                              |
| ----------------------------- | ------------------------------- | ------------ | ------------------------------------------------------ |
| `td.yaml`                     | Thing Description               | `td`         | `https://www.w3.org/ns/wot-next/td-ontology#`          |
| `hctl.yaml`                   | Hypermedia Controls             | `hctl`       | `https://www.w3.org/ns/wot-next/hypermedia-ontology#`  |
| `wotsec.yaml`                 | WoT Security                    | `wotsec`     | `https://www.w3.org/ns/wot-next/security-ontology#`    |
| `jsonschema.yaml`             | JSON Schema in RDF              | `jsonschema` | `https://www.w3.org/ns/wot-next/json-schema-ontology#` |
| `tm.yaml`                     | Thing Model                     | `tm`         | `https://www.w3.org/ns/wot-next/tm-ontology#`          |
| `profiles/td_jsonschema.yaml` | none, see [Profiles](#profiles) |              |                                                        |

The classes they define:

- `td.yaml`: `Thing`, `InteractionAffordance`, `PropertyAffordance`, `ActionAffordance`,
  `EventAffordance`, `VersionInfo`, `MultiLanguage`
- `hctl.yaml`: `Link`, `Form`, `ExpectedResponse`, `AdditionalExpectedResponse`
- `wotsec.yaml`: `SecurityScheme` and its nine schemes, such as `BasicSecurityScheme` and `OAuth2SecurityScheme`
- `jsonschema.yaml`: `DataSchema` and its seven subclasses, such as `ObjectSchema` and `StringSchema`
- `tm.yaml`: `ThingModel`

`td.yaml` is the root schema. It imports the other three vocabularies, and they import each other where
a term of one vocabulary points to a class of another, for example `forms` of an affordance pointing to `Form`.

`tm.yaml` is experimental. Nothing is generated from it yet: it is not listed in `../wot-toolchain.yaml` and
no schema imports it.

## What is generated from them

The resources are written to `linkml/gens/`. The [README of `linkml/`](../README.md) has the command.

| Generated file                              | Content                                               | From                                                      |
| ------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------- |
| `index.html`                                | The specification, with one table per class           | all four vocabularies                                     |
| `assertions/assertions.csv`                 | The assertions of the specification                   | the specification and `testing/inputs/extra-asserts.html` |
| `jsonschema/jsonschema.json`                | JSON Schema that validates a TD                       | `profiles/td_jsonschema.yaml`                             |
| `jsonldcontext/context.jsonld`              | JSON-LD context of the TD                             | all four vocabularies                                     |
| `jsonldcontext/td-context.jsonld`           | JSON-LD context of the Thing Description vocabulary   | `td.yaml`                                                 |
| `jsonldcontext/hypermedia-context.jsonld`   | JSON-LD context of the Hypermedia Controls vocabulary | `hctl.yaml`                                               |
| `jsonldcontext/wot-security-context.jsonld` | JSON-LD context of the WoT Security vocabulary        | `wotsec.yaml`                                             |
| `jsonldcontext/json-schema-context.jsonld`  | JSON-LD context of the JSON Schema vocabulary         | `jsonschema.yaml`                                         |
| `owl/<prefix>.ttl`                          | Ontology of one vocabulary                            | that vocabulary                                           |
| `shacl/shapes.shacl.ttl`                    | SHACL shapes that validate a TD as RDF                | all four vocabularies                                     |
| `static/visualization/<prefix>.svg`         | Class diagram of one vocabulary                       | that vocabulary                                           |
| `linkml/linkml.yaml`                        | All schemas merged into one file                      | all four vocabularies                                     |

## How a schema is built

Each schema has a header (`id`, `name`, `version`, `prefixes`, `imports`) and then up to four lists:

- `classes`: what a TD is made of, such as `Thing` or `Form`.
- `slots`: the terms, such as `title` or `contentType`. A slot is defined once and can be used by several classes.
- `enums`: closed lists of values, such as the operation types of a form.
- `types`: datatypes that LinkML does not have built in.

A slot looks like this (from `hctl.yaml`):

```yaml
contentType:
  description: >-
    Assign a content type based on a media type (e.g., text/plain) and potential parameters
    (e.g., charset=utf-8) for the media type [RFC2046].
  slot_uri: hctl:forContentType
  annotations:
    spec_description: >-
      Assign a content type based on a media type (e.g., `text/plain`) and potential parameters (e.g., `charset=utf-8`) for the media type [[RFC2046]].
  range: string
```

- The key (`contentType`) is the name of the term in a TD document.
- `slot_uri` is the IRI of the term in RDF.
- `range` is the type of the value: a datatype, an enum or a class.
- `description` is plain text. It goes into the ontology and the JSON Schema.
- `spec_description` is the text of the specification table. It may use the markup of the specification: backticks
  for code and `[[RFC2046]]` for a reference.

A class lists its slots under `slots`. A term that only one class has can be defined inside that class under
`attributes` instead. What holds for a slot in that class only, such as being mandatory there, is
stated under `slot_usage` (from `profiles/td_jsonschema.yaml`):

```yaml
RootForm:
  is_a: Form
  description: A form of the Thing itself, which has no default operation type.
  slot_usage:
    op:
      required: true
```

## Common changes

| To                                  | Do                                                                           |
| ----------------------------------- | ---------------------------------------------------------------------------- |
| Change the text of a term           | Edit `description` and, if the slot has one, `spec_description`              |
| Add a term                          | Add a slot under `slots` and name it under `slots` of each class that has it |
| Make a term mandatory               | Set `required: true` on the slot, or under `slot_usage` for one class only   |
| Allow several values                | Set `multivalued: true`                                                      |
| Add a value to a closed list        | Add it under `permissible_values` of the enum                                |
| Add a class                         | Add it under `classes`; use `is_a` if it is a subclass                       |
| Add longer prose to a class section | Edit `../spec/sections/<Class>.html`, not the schema                         |

After a change, generate the resources and look at the result in `linkml/gens/`. The "Generate resources from LinkML"
workflow does the same for a pull request and fails if the toolchain reports an error.

## Annotations

Where LinkML has no keyword for what a generated file needs, the schemas use annotations that the toolchain
understands.

| Annotation                         | On    | Effect                                                                        |
| ---------------------------------- | ----- | ----------------------------------------------------------------------------- |
| `spec_description`                 | slot  | Text of the term in the specification table                                   |
| `spec_default`                     | slot  | The term has a default value; the table says "with default"                   |
| `spec_type_values`                 | slot  | Values shown in the type column of the table                                  |
| `spec_exclude`                     | slot  | The term is left out of the specification table and the class diagram         |
| `jsonld_container`                 | slot  | `@container` of the term in the JSON-LD context                               |
| `jsonld_index`                     | slot  | The term is a map keyed by a property of its values                           |
| `jsonschema_flatten_subclasses`    | class | JSON Schema: the slots of the subclasses are merged into the class            |
| `jsonschema_oneof_dispatch`        | class | JSON Schema: one of the subclasses is chosen by the value of a slot           |
| `jsonschema_enum_subset_partition` | class | JSON Schema: names the slot and the enum whose values are split into subsets  |
| `jsonschema_form_subset`           | slot  | JSON Schema: the subset of operation types allowed in the forms of this class |
| `jsonschema_prefix_members`        | slot  | JSON Schema: fixed first items of an array                                    |

The toolchain describes the first eight in
[WoT Custom Annotations](https://github.com/w3c/wot-thing-description-toolchain/blob/main/docs/guidelines/wot-custom-annotations.md).

## Profiles

A profile imports a vocabulary schema and narrows it for one generator only. It adds no vocabulary terms.

`profiles/td_jsonschema.yaml` is the profile of the JSON Schema (`generators.jsonschema.schema` in
`../wot-toolchain.yaml`). It states what a JSON document can be checked for but the vocabulary does not define, such as
the shape of the `@context` array. Only the JSON Schema is generated from it.

## Versions

Each schema states its version in `version` of its header. The vocabulary schemas say `td-next`. The profile says
`td-next-<UTC date and time>`, and the generated JSON Schema carries that value. Update it when the profile changes.

## Further reading

- [LinkML documentation](https://linkml.io/linkml/)
- [LinkML naming conventions](https://github.com/w3c/wot-thing-description-toolchain/blob/main/docs/guidelines/linkml-naming-conventions.md)
  of the toolchain
- [Known LinkML gaps](https://github.com/w3c/wot-thing-description-toolchain/blob/main/docs/known-linkml-gaps.md) and
  how the schemas work around them
