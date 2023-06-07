# Nuxt 3 Minimal Starter

Look at the [nuxt 3 documentation](https://v3.nuxtjs.org) to learn more.

## Setup

Make sure to install the dependencies:

```bash
yarn install
```

## Graphql-Types

Generate the Graphql-Types before building the server

```bash
npm run gql
```

## Development Server

Start the development server on http://localhost:3000

```bash
npm run dev
```

Optionally start graphql type watching

```bash
npm run gql:watch
```

## Production

Build the application for production
(note that the web application needs to be deployed to its own domain at the
root path!):

```bash
npm run build
```

Locally preview production build:

```bash
npm run preview
```

Auto-format the project using Prettier:

```bash
npm run format
```

Checkout the [deployment documentation](https://v3.nuxtjs.org/docs/deployment) for more information.

# Integrations TODO

## Apollo

[Official support](https://github.com/nuxt-community/apollo-module/issues/413) almost finished. (Open PR)

Replace [substitute](https://github.com/newbeea/nuxt3-apollo-module) soon

## i18n

[Official package](https://github.com/nuxt-community/i18n-module/issues/1410) already in development.
Wait with localization until official support is there.
Possible [more official package](https://v3.nuxtjs.org/community/roadmap/#%EF%B8%8F-roadmap) coming. Check nuxt roadmap before implementaion.

## Auth

[Planned integration](https://v3.nuxtjs.org/community/roadmap/#%EF%B8%8F-roadmap) into nuxt, but no progress yet. Nuxt 2 module has also no support yet.
Mock authentication and add backend connection later on.

## SSG

[Official package](https://github.com/nuxt/framework/discussions/560) will probaby finish development soon. Wait for official support.

## Vuetify

Almost stable [release](https://github.com/vuetifyjs/vuetify/issues/14984). Use already in beta phase.
