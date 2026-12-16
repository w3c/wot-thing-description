# Prose of the class sections

Each class of the TD has a section in the specification: a heading, a description, and the vocabulary table. The
heading, the description and the table are generated from the [schemas](../schemas/README.md). Any further text of
the section is written by hand in `sections/`.

## Where the text goes

A file in `sections/` is named after its class, exactly as the class is written in the schema. Only such files are
allowed in that directory.

| File                 | Position in the section                                               |
| -------------------- | --------------------------------------------------------------------- |
| `<Class>.intro.html` | Before the vocabulary table. It replaces the description of the class |
| `<Class>.html`       | After the vocabulary table                                            |

Both files are optional. A file whose name matches no class of the specification is reported as an error.

## What can be written

| Write                                   | To get                                                               |
| --------------------------------------- | -------------------------------------------------------------------- |
| Text, with an empty line between blocks | Paragraphs                                                           |
| `` `title` ``                           | Code                                                                 |
| `*text*`, `**text**`                    | Emphasis, strong emphasis                                            |
| `- item`, `1. item`                     | Lists                                                                |
| `[=Thing=]`                             | A link to a term of [`../xref/glossary.yaml`](../xref/glossary.yaml) |
| `[[RFC6750]]`, `[[!BCP47]]`             | An informative, a normative reference                                |
| `[text](#sec-default-values)`           | A link to another place in the specification                         |
| HTML, such as `<p class="note">`        | The same HTML. Backticks and `[=Term=]` also work inside it          |
| `%enum_rows('OperationType', 'name')%`  | One table row per value of an enum of the schema                     |

A `[=Term=]` that is not in the glossary is reported as an error. Add the term to `../xref/glossary.yaml` first:

```yaml
terms:
  Action:
    id: dfn-action
    aliases: ["Actions", "action", "actions"]
```

`id` is the anchor of the definition in the specification. A term defined in another document has `href` with its
URL instead. `aliases` lists the other spellings that link to the same term.

The columns of `%enum_rows(…)%` are `name`, `description` or `comment:<prefix>`. `comment:Source` shows the comment of
the value that starts with `Source - `, without that prefix. `Link.html` shows the use inside a table.

## Assertions

A sentence that implementations are tested against is marked by hand:

```html
<span class="rfc2119-assertion" id="td-multilanguage-value">Each value of the `MultiLanguage` [=Map=] MUST be of type
`string`.</span>
```

- Each marked sentence becomes one row of the generated `assertions/assertions.csv`, with the `id` as its name.
- The `id` is mandatory and is used once in the whole specification.
- Keep the `id` of an existing assertion when its text changes. The tests refer to it.
- Nothing is marked automatically. A sentence with MUST, SHOULD or MAY that has no `<span>` is not in the list of
  assertions.

The rows of the vocabulary tables need no markup. Each row is already an assertion, named
`td-vocab-<term>--<Class>`.

Text outside the class sections, such as the introduction or the chapters on serialization, is written in
[`../index.template.html`](../index.template.html) and follows the same rule for assertions.

## Checking the result

Generate the resources as described in the [README of `linkml/`](../README.md) and look at the section in
`linkml/gens/index.html` and at the rows in `linkml/gens/assertions/assertions.csv`.
