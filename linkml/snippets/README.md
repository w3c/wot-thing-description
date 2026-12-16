# Examples of the specification

Every example shown in the specification is a JSON file in this directory. An example needs three things: the JSON
file, an entry in `_snippets.yaml` and a place in the specification.

## 1. The JSON file

One file per example, named `<name>.json`. Write a complete TD or Thing Model, so that it can be validated. The
specification can show only a part of it.

## 2. The entry in `_snippets.yaml`

Entries are listed under `snippets:`. The key of an entry is the file name without `.json`.

```yaml
snippets:
  action-serialization:
    id: action-serialization-sample
    title: Sample of an Action serialization
    hide_paths:
      - "@context"
      - id
      - title
      - securityDefinitions
      - security
      - actions.*.forms.*
```

| Field        | Meaning                                                      | Default |
| ------------ | ------------------------------------------------------------ | ------- |
| `id`         | Anchor of the example. Mandatory for the layout `aside`      |         |
| `title`      | Title of the example                                         |         |
| `layout`     | `aside` for a numbered example, `pre` for a plain code block | `aside` |
| `hide_paths` | Members shown as `// ...`                                    |         |
| `show_paths` | Members shown; all others become `// ...`                    |         |
| `validate`   | `false` skips the validation of the file                     | `true`  |

A path names a member by its keys, separated by dots. `*` stands for any one key: `properties.*.forms` is the `forms`
member of every property. Use either `hide_paths` or `show_paths`; if both are given, `show_paths` is ignored.

### Examples that combine files

Entries under `groups:` show several files as one example. The key of the entry is the name used in the
specification.

A TD without and with its default values, switched by a checkbox:

```yaml
groups:
  coap-binding:
    layout: with-default
    title: MyLampThing with CoAP Protocol Binding
    toggle_label: with Default Values
    compact: coap-binding-compact
    expanded: coap-binding-expanded
```

Several files in tabs:

```yaml
groups:
  linking-td-to-tm:
    title: Linking Thing Description to a Thing Model Definition
    tabs:
      - snippet: smart-pump-tm
        label: Thing Model
        tab_class: thingmodel
        selected: true
      - snippet: smart-pump-td
        label: Thing Description
        tab_class: thingdescription
```

`title` is mandatory. `compact`, `expanded` and `snippet` name entries under `snippets:`.

## 3. The place in the specification

`%snippet('<name>')%` in `../index.template.html` inserts the example or the group with that name.

## Validation

Two things are validated.

- **`_snippets.yaml`**, when the resources are generated. The toolchain has a
  [LinkML schema](https://github.com/w3c/wot-thing-description-toolchain/blob/main/src/wot_toolchain/schemas/snippets.yaml)
  for this file. An unknown field or a wrong value is reported as an error, and so is a `%snippet('<name>')%` without
  an entry.
- **Each JSON file**, by the second command in the [README of `linkml/`](../README.md). A TD is validated against the
  JSON Schema generated from the schemas, a Thing Model (`"@type": "tm:ThingModel"`) against
  `validation/tm-json-schema-validation.json`. So an example cannot contradict the vocabulary it illustrates.

Set `validate: false` only for a file that cannot be valid, for example one that holds a part of a TD. The command
reports such files as skipped.

The "Generate resources from LinkML" workflow runs both for a pull request and fails on an error.

The [Snippet Authoring Guide](https://github.com/w3c/wot-thing-description-toolchain/blob/main/docs/guidelines/snippet-authoring.md)
of the toolchain describes all fields with worked examples.
