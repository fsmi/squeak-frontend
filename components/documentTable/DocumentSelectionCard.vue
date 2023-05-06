<template>
    <v-card elevation="5" class="pa-5 mx-0 rounded-lg">
        <DocumentFilterSettings @filter-options="filterData = $event"/>
        <DocumentTable :filter-data="filterData"/>
    </v-card>
</template>
<script lang="ts" setup>
import {DocumentFilter} from "~/model/generated/graphql";

// default FilterOptions
const filterData = useState < DocumentFilter[] > (() => [{public: true}]);

</script>