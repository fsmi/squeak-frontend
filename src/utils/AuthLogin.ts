import { useAuth } from "@/stores/auth";
import { useRouter } from "vue-router";

export const performLogin = (
  username: string,
  password: string,
  provider: string,
  next?: string,
) => {
  const $auth = useAuth();
  const router = useRouter();
  $auth.login({ username, password, provider }).then(() => {
    if (next) {
      router.replace({ path: next });
    } else {
      router.replace("/");
    }
  });
};
