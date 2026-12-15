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

| Path                  | Content                                                                                                                                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `schemas/`            | LinkML schemas of the TD, Hypermedia Controls, WoT Security and JSON Schema vocabularies, the Thing Model schema (experimental) and the profile of the JSON Schema. See its [README](schemas/README.md) |
| `index.template.html` | Template of the specification. The generated vocabulary tables, class diagrams and examples are inserted into it                                                                                        |
| `spec/sections/`      | Prose of the class sections of the specification                                                                                                                                                        |
| `snippets/`           | Examples shown in the specification, validated against the generated JSON Schema. See its [README](snippets/README.md)                                                                                  |
| `xref/glossary.yaml`  | Terms the specification text links to                                                                                                                                                                   |
| `extra-asserts.html`  | Assertions that are tested but are not in the specification                                                                                                                                             |
| `figures/`            | Static figures of the specification, such as the binding mechanism. They are not generated                                                                                                              |
| `wot-toolchain.yaml`  | Config of the toolchain: the schemas, the generators and the paths of the inputs                                                                                                                        |
| `requirements.txt`    | The toolchain version the resources are generated with                                                                                                                                                  |

## Generating the resources

[uv](https://docs.astral.sh/uv/) and [Graphviz](https://graphviz.org/) are needed. From the root of the repository:

```bash
uv run --no-project --python 3.14 --with-requirements linkml/requirements.txt \
  wot-toolchain generate-wot-resources --config linkml/wot-toolchain.yaml
```

The resources are written to `linkml/gens/`, which is not committed. The published files of this repository
(`index.html`, `context/`, `validation/`, `ontology/`, `visualization/`) are not touched.

The "Generate resources from LinkML" workflow does the same for every pull request that changes this directory, and
uploads the result as the `td-resources` artifact. It also validates the examples in `snippets/`.
