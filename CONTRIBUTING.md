# Contributing

Thanks for helping! Bug reports, ideas and pull requests are welcome.

## Setup

```bash
git clone https://github.com/PfadiMH/ecamp-cli && cd ecamp-cli
npm ci
npm run build
node dist/ecamp.mjs --help
```

Use a separate config directory while developing so you don't touch your real login:

```bash
export ECAMP_CONFIG_DIR=$PWD/.ecamp-dev
node dist/ecamp.mjs login -i https://dev.ecamp3.ch -e test@example.com   # public demo account, password "test"
```

## Before you open a pull request

```bash
npm run typecheck
npm test
npm run build && npm run test:integration   # talks to dev.ecamp3.ch
npm run docs                                # if you changed commands or options
```

- Keep `--json` output backwards compatible (see [docs/json-output.md](docs/json-output.md)).
- Every write must work with `--dry-run`; every delete must ask (or need `--yes`).
- Add a unit test for logic, an integration step for new API calls.
- Test against [dev.ecamp3.ch](https://dev.ecamp3.ch) or a local eCamp (see the
  [eCamp dev setup](https://github.com/ecamp/ecamp3/wiki)), never against production camps.
  Point the integration test elsewhere with `ECAMP_IT_URL`, `ECAMP_IT_EMAIL`, `ECAMP_IT_PASSWORD`.
- No secrets in commits: tokens, cookies, `credentials.json`, `.env`.

## Commit messages

Short imperative subject (`add checklist check command`), body explaining why if it is not obvious.
