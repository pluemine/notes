# notes

Complex ideas explained through simple, interactive visual notes, at [pluemine.github.io/notes](https://pluemine.github.io/notes/).

A static site built with [Next.js](https://nextjs.org) and TypeScript.

## Running it

[mise](https://mise.jdx.dev) installs the versions of Node.js and pnpm named in `mise.toml`.

```bash
mise install
pnpm install
pnpm dev
```

The site is then at `http://127.0.0.1:3000/notes`.

| Command       | What it does                                                    |
| ------------- | --------------------------------------------------------------- |
| `pnpm dev`    | Starts the site and updates it while files change               |
| `pnpm build`  | Writes the finished site to `out/`                              |
| `pnpm format` | Formats every file                                              |
| `pnpm test`   | Runs the tests                                                  |
| `pnpm check`  | Checks formatting, types, lint rules and tests, and then builds |

## Changing the content

Everything a visitor reads is in `content/`.

| File               | Holds                                                                                |
| ------------------ | ------------------------------------------------------------------------------------ |
| `site.json`        | The addresses, the name, and the words on the first page                             |
| `collections.json` | What belongs together, such as University, and its groups, such as University Year 1 |
| `fields.json`      | The fields of subjects, each with its color                                          |
| `subjects/`        | A folder for each subject: `subject.json`, and its chapters in `chapters/`           |

Groups and fields are shown in the order of their files, and only when they have subjects. The name of a chapter's file, such as `01-slope-from-zero.json`, gives its place and its address. A new file needs a restart of `pnpm dev`.

The fields are defined in [`src/content/`](src/content), starting from [`schema.ts`](src/content/schema.ts). A mistake is reported with its file and field.

## The interface

`src/ui` holds the colours, the type and the basic parts. Each file is the same as in [pluemine.github.io](https://github.com/pluemine/pluemine.github.io/tree/main/src/ui), where their use is explained, so that both sites look and behave alike. A change belongs in both.

What only this site needs is in `src/site`.

## Making a change

- `main` changes through pull requests, and every pull request has to pass `pnpm check`.
- Branches are named `type/short-name`, such as `feat/home-page`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org), one per logical step. Pull requests are merged with a merge commit, so each step stays in the history.

## Publishing

A change on `main` is checked, built and published to GitHub Pages by [`deploy.yml`](.github/workflows/deploy.yml). It can also be started by hand from the Actions tab.

## License

The code is under the [MIT License](LICENSE). The writing and the pictures in [`content/`](content) are © Suchut Sapsathien, all rights reserved.
