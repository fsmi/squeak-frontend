/**
 * This is an option for <v-autocomplete>.
 *
 * @see https://vuetifyjs.com/en/api/v-autocomplete/#props-items
 */
export interface AutocompleteOption {
  title: string;
  // As we are still on an old version of vuetify, we need to set the old
  // attribute. The attribute name recently changed, see
  // https://github.com/vuetifyjs/vuetify/pull/15110.
  name: string;
  value: string;
  disabled?: boolean;
}
