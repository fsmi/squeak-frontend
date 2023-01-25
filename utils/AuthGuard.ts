import { Permission } from "~/model/generated/graphql";

export type PermissionCallback = (permitted: boolean) => void
export type ACL = [Permission[], PermissionCallback][]

export type AuthGuardPageMeta = {
    access: Permission[];
}

export const logicPermissionAnd = (permissions: Permission[], checker: (permission: Permission) => boolean | undefined) => {
    return permissions
        .map((permission) => checker(permission))
        .reduce((prev, current) => prev && current, true);
}