# LinkML sources of the Thing Description

The files in this directory are the sources of the next TD version (`td-next`). The
[wot-toolchain](https://github.com/w3c/wot-thing-description-toolchain) generates the specification, the JSON Schema,
the JSON-LD contexts, the ontologies, the SHACL shapes and the class diagrams from them.

| Path                  | Content                                                                              |
| --------------------- | ------------------------------------------------------------------------------------ |
| `wot-toolchain.yaml`  | Config of the toolchain: which schemas, which generators, where the inputs are       |
| `requirements.txt`    | The toolchain version the resources are generated with                               |
| `schemas/`            | LinkML schemas of the TD, hypermedia controls, security and data schema vocabularies |
| `index.template.html` | Template of the specification, the generated sections are inserted into it           |
| `spec/sections/`      | Prose of the class sections of the specification                                     |
| `snippets/`           | Examples shown in the specification, validated against the generated JSON Schema     |
| `xref/glossary.yaml`  | Terms the specification text links to                                                |
| `extra-asserts.html`  | Assertions that are tested but are not in the specification                          |
| `figures/`            | Hand-made figures of the specification                                               |

## Generating the resources

[uv](https://docs.astral.sh/uv/) and [Graphviz](https://graphviz.org/) are needed. From the root of the repository:

```bash
uv run --no-project --python 3.14 --with-requirements linkml/requirements.txt \
  wot-toolchain generate-wot-resources --config linkml/wot-toolchain.yaml
```

The resources are written to `linkml/gens/`, which is not committed. The published files of this repository
(`index.html`, `context/`, `validation/`, `ontology/`, `visualization/`) are not touched.

The "Generate resources from LinkML" workflow does the same for every pull request that changes this directory and
uploads the result as the `td-resources` artifact.
