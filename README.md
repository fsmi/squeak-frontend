# Squeak Frontend

The squeak frontend is a [Vue3](https://vuejs.org)-based App (currently a Single Page Application) using [Vuetify](https://vuetifyjs.com) implementing the API defined by the [Squeak Backend](https://git.fsmi.org/squeak/squeak-api).
Therefore the squeak frontend is using GraphQL to interact with the API.

## Directory Structure

The directory structure is somehow inspired by Nuxt (as previously used for squeak).

- `src/pages` contains all pages visitable. The Vue-Router is auto-generated using [unplugin-vue-router](https://github.com/posva/unplugin-vue-router).
- `src/components` contains all "normal" vue components used to display content and define functionaliy.
- `src/stores` contains all files regarding App state used in multiple components. Squeak uses [pinia](https:/pina.vuejs.org).
- `src/config` contains all variables which customize the intended behaviour, e.g. defines first semester.
- `src/utils` currently contains many functions and types used across the whole app.
- `src/model/generated` contains all generated graphql types.

## Getting Started

To test squeak yourself follow these steps:

- Make sure to install the dependencies:

```bash
yarn install
```

- Generate the necessary Graphql-Types to get TS working:

```bash
yarn gql
```

- Start the development server on http://localhost:5173

```bash
yarn dev
```

## Building for Production

Build the application for production
(note that the web application needs to be deployed to its own domain at the
root path!):

- Build the frontend for deployment (Output directory is `dist`):

```bash
yarn build-only
```

- Locally preview production build:

```bash
yarn preview
```

## Testing

Make sure to test the project before deploying:

```bash
yarn test
```

## Contributing

Before committing to a branch, make sure to verify your code:

```bash
yarn verify
```

This will generate gql types, format your code, check all types, lint possible errors and run all tests.
