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

| Command       | What it does                                             |
| ------------- | -------------------------------------------------------- |
| `pnpm dev`    | Starts the site and updates it while files change        |
| `pnpm build`  | Writes the finished site to `out/`                       |
| `pnpm format` | Formats every file                                       |
| `pnpm check`  | Checks formatting, types and lint rules, and then builds |

## The interface

`src/ui` holds the colours, the type and the basic parts. Its files are the same as in [pluemine.github.io](https://github.com/pluemine/pluemine.github.io/tree/main/src/ui), where their use is explained, so that both sites look and behave alike. A change belongs in both.

What only this site needs is in `src/site`.

## Making a change

- `main` changes through pull requests, and every pull request has to pass `pnpm check`.
- Branches are named `type/short-name`, such as `feat/home-page`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org), one per logical step. Pull requests are merged with a merge commit, so each step stays in the history.

## License

The code is under the [MIT License](LICENSE). The writing is © Suchut Sapsathien, all rights reserved.
