#!/bin/bash
patch node_modules/@nuxtjs/apollo/dist/runtime/plugin.mjs -i .patches/@nuxtjs/apollo/plugin.mjs.patch -R
patch node_modules/@nuxtjs/apollo/dist/module.d.ts -i .patches/@nuxtjs/apollo/module.d.ts.patch -R
patch node_modules/@nuxtjs/apollo/dist/module.mjs -i .patches/@nuxtjs/apollo/module.mjs.patch -R