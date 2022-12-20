<template>
    <v-hover>
        <template v-slot:default="{isHovering, props}">

            <v-btn
                dark
                v-on="on"
                v-bind="props"
                >
                Dropdown
            </v-btn>
            <v-list :hidden="isHovering">
                <v-list-item
                    v-for="(room, index) in rooms"
                    :key="index"
                >   
                    <v-list-item-title>{{room}}</v-list-item-title>
                </v-list-item>
            </v-list>
        </template>
    </v-hover>
</template>

<script>
    const rooms = ["Info", "Mathe"]
</script>