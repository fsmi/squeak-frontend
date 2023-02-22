<template>
  <ClientOnly>
    Document selection: {{ $useCart.get().value.documents }} Deposit selection:
    {{ $useCart.get().value.deposits }}
  </ClientOnly>
</template>
