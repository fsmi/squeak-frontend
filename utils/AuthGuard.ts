import { Permission } from "~/model/generated/graphql";

export type PermissionCallback = (permitted: boolean) => void
export type ACL = [Permission[], PermissionCallback][]

export type AuthGuardPageMeta = {
    access: Permission[];
    acl: ACL;
}