# LinkML sources of the Thing Description

The files in this directory are the sources of the next TD version (`td-next`). The
[wot-toolchain](https://github.com/w3c/wot-thing-description-toolchain) generates these resources from them:

- the specification (`index.html`) and the list of its assertions
- the JSON Schema that validates a TD
- the JSON-LD contexts
- the ontologies of the four vocabularies
- the SHACL shapes
- the class diagrams of the four vocabularies
- one LinkML schema that merges all vocabulary schemas

## What is written by hand

| Path                  | Content                                                                          | Guide                        |
| --------------------- | -------------------------------------------------------------------------------- | ---------------------------- |
| `schemas/`            | LinkML schemas of the vocabularies: classes, terms, types, what is mandatory     | [README](schemas/README.md)  |
| `index.template.html` | Text of the specification outside the class sections                             |                              |
| `spec/sections/`      | Text of the class sections, before and after the generated vocabulary table      | [README](spec/README.md)     |
| `snippets/`           | Examples of the specification: one JSON file each, listed in `_snippets.yaml`    | [README](snippets/README.md) |
| `xref/glossary.yaml`  | Terms the specification text links to                                            | [README](spec/README.md)     |
| `wot-toolchain.yaml`  | Config of the toolchain: the schemas, the generators and the paths of the inputs |                              |
| `pyproject.toml`      | The toolchain version the resources are generated with                           |                              |

One input is outside this directory: `testing/inputs/extra-asserts.html`, the hand-written assertions that are tested
but are not in the specification. The toolchain adds them to the generated list of assertions.

The examples are checked twice. `_snippets.yaml` is validated against a LinkML schema of the toolchain, and each JSON
file is validated against the JSON Schema that is generated from `schemas/`.

## Generating the resources

1. Install [uv](https://docs.astral.sh/uv/getting-started/installation/) and
   [Graphviz](https://graphviz.org/download/). Nothing else is installed by hand: uv fetches Python and the toolchain
   on the first run.
2. From the root of the repository, generate the resources:

   ```bash
   uv run --project linkml wot-toolchain generate-wot-resources --config linkml/wot-toolchain.yaml
   ```

3. Validate the examples against the generated JSON Schema:

   ```bash
   uv run --project linkml wot-toolchain validate-snippets --snippets linkml/snippets \
     --td-schema linkml/gens/jsonschema/jsonschema.json \
     --tm-schema validation/tm-json-schema-validation.json
   ```

4. Look at the result in `linkml/gens/`. The specification is `linkml/gens/index.html`; the
   [README of `schemas/`](schemas/README.md#what-is-generated-from-them) lists all files.

Both commands end with an error message and a non-zero exit code if an input is wrong.

`linkml/gens/` is not committed. The published files of this repository (`index.html`, `context/`, `validation/`,
`ontology/`, `visualization/`) are not touched.

## In a pull request

Commit only the changed sources. The "Generate resources from LinkML" workflow runs the two commands for every pull
request that changes this directory and uploads the result as the `td-resources` artifact.

## Updating the toolchain

`pyproject.toml` names the commit of the toolchain in `rev`. To use a newer toolchain, change `rev` and generate the
resources again.
