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

Markdown and HTML, both in the same file.

| Write                                   | To get                                                      |
| --------------------------------------- | ----------------------------------------------------------- |
| Text, with an empty line between blocks | Paragraphs                                                  |
| `` `title` ``                           | Code                                                        |
| `*text*`, `**text**`                    | Emphasis, strong emphasis                                   |
| `- item`, `1. item`                     | Lists                                                       |
| HTML, such as `<p class="note">`        | The same HTML. Backticks and `[=Term=]` also work inside it |

## Links

| Write                         | Links to                                                      |
| ----------------------------- | ------------------------------------------------------------- |
| `[=Thing=]`                   | A term of [`../xref/glossary.yaml`](../xref/glossary.yaml)    |
| `[text](#sec-default-values)` | An anchor of the specification, shown with the text you write |
| `[[RFC6750]]`                 | An entry of the references                                    |
| `[[!BCP47]]`                  | An entry of the references; the `!` makes it a normative one  |

### Terms

`[=Thing=]` is shown as the word "Thing" and links to its definition. The term must be in `../xref/glossary.yaml`;
a term that is not there is reported as an error.

```yaml
terms:
  Action:
    id: dfn-action
    aliases: ["Actions", "action", "actions"]
```

- `id` is an anchor of the specification. It is usually the definition of the term, but any anchor is accepted, also
  the one of a section.
- `href` is used instead of `id` for a term defined in another document. It holds the URL.
- `aliases` lists the other spellings that link to the same place.

For one link to a section, write `[text](#anchor)`. Add a glossary entry only when the same words link to the same
place in many sentences.

### References

`[[RFC6750]]` and `[[!BCP47]]` are ReSpec syntax. The toolchain leaves them unchanged, and ReSpec turns them into
links to the references when the specification is opened.

## Table rows from an enum

The values of an enum, such as the operation types, are defined in the schema. `%enum_rows(…)%` writes one table row
for each value, so that the values are not written a second time by hand. The table around the rows is written by
hand (from `sections/Form.html`):

```html
<table class="def numbered">
  <thead>
    <tr>
      <th>Operation Type</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    %enum_rows('OperationType', 'name', 'description')%
  </tbody>
</table>
```

The first argument is the name of the enum in the schema. Each further argument is one column:

| Column             | Content of the cell                                                    |
| ------------------ | ---------------------------------------------------------------------- |
| `name`             | The value, such as `readproperty`                                      |
| `description`      | The `description` of the value                                         |
| `comment:<prefix>` | The entry under `comments` of the value that starts with `<prefix> - ` |

`sections/Link.html` uses `comment:Occurrence` and `comment:Source`.

## Assertions

An assertion is a statement that implementations are tested against. All assertions are listed in the generated
`assertions/assertions.csv`. There are two kinds:

| Assertion                           | Marked by     | `id`                       |
| ----------------------------------- | ------------- | -------------------------- |
| A row of a vocabulary table         | the toolchain | `td-vocab-<term>--<Class>` |
| A sentence of the hand-written text | the author    | chosen by the author       |

The rows of the vocabulary tables need nothing from the author. A term that is added to a schema is in the list of
assertions.

A sentence is marked by hand:

```html
<span class="rfc2119-assertion" id="td-multilanguage-value">Each value of the `MultiLanguage` [=Map=] MUST be of type
`string`.</span>
```

- The toolchain does not search the text for MUST, SHOULD or MAY. A sentence without the `<span>` is not in the list
  of assertions.
- The `id` is mandatory and is used once in the whole specification.
- Keep the `id` of an existing assertion when its text changes. The tests refer to it.

Text outside the class sections, such as the introduction or the chapters on serialization, is written in
[`../index.template.html`](../index.template.html) and follows the same rule for sentences.

## Checking the result

Generate the resources as described in the [README of `linkml/`](../README.md) and look at the section in
`linkml/gens/index.html` and at the rows in `linkml/gens/assertions/assertions.csv`.
