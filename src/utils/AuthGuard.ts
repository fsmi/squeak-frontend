import { Permission } from "@/model/generated/graphql";

export type PermissionCallback = (permitted: boolean) => void;

export type AuthGuardPageMeta = {
  access?: () => Promise<Permission[]>;
};

export const accessGranted = (
  required: Permission[],
  granted: Permission[],
) => {
  return required.reduce((acc, perm) => acc && granted.includes(perm), true);
};
