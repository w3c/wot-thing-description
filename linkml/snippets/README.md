# Examples of the specification

Every example shown in the specification is a JSON file in this directory. An example needs three things: the JSON
file, an entry in `_snippets.yaml` and a place in the template.

## 1. The JSON file

One file per example, named `<name>.json`. It usually holds a complete TD or Thing Model; the specification can show
a part of it.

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
| `id`         | Anchor of the example in the specification                   |         |
| `title`      | Title of the example                                         |         |
| `layout`     | `aside` for a numbered example, `pre` for a plain code block | `aside` |
| `hide_paths` | Members shown as `// ...`                                    |         |
| `show_paths` | Members shown; all others become `// ...`                    |         |
| `validate`   | `false` skips the validation of the file                     | `true`  |

Entries under `groups:` combine files: `compact` and `expanded` show a TD without and with its default values, `tabs`
shows several files in tabs.

## 3. The place in the template

`%snippet('<name>')%` in `../index.template.html` inserts the example.

## Validation

`_snippets.yaml` is validated when the resources are generated. An invalid entry is reported as an error and fails the
"Generate resources from LinkML" workflow.

The same workflow validates each JSON file: a TD against the generated JSON Schema, a Thing Model against
`validation/tm-json-schema-validation.json`. A file with `validate: false` is skipped, for example a file that holds
only a part of a TD.

The [Snippet Authoring Guide](https://github.com/w3c/wot-thing-description-toolchain/blob/main/docs/guidelines/snippet-authoring.md)
of the toolchain describes all fields with worked examples.
