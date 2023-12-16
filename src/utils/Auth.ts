import { type FetchResult } from "@apollo/client/core";
import { useApolloClient } from "@vue/apollo-composable";
import { secondsInADay } from "@/config/constants";
import { graphql } from "@/model/generated";
import {
  Permission,
  type Actor,
  type LoginMutation,
} from "@/model/generated/graphql";
