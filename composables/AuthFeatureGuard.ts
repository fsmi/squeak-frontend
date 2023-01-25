import { ACL, logicPermissionAnd } from "~/utils/AuthGuard";

export const useAuthFeatureGuard = () => {
  return (acl: ACL) => {
    acl.forEach(([permissions, cb]) => {
      const permitted = logicPermissionAnd(
        permissions,
        useNuxtApp().$auth.hasPermission
      );
      cb(!!permitted);
    });
  };
};
