import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  changeOwnPassword,
  createAdmin,
  getAdmins,
  resetAdminPassword,
  updateAdmin,
} from "./api";

export function useAdmins() {
  return useQuery({ queryKey: ["admins"], queryFn: getAdmins });
}

function useAdminMutation<T, R>(fn: (input: T) => Promise<R>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admins"] }),
  });
}

export function useCreateAdmin() {
  return useAdminMutation(createAdmin);
}

export function useUpdateAdmin() {
  return useAdminMutation(
    ({ id, ...input }: { id: number; name?: string; isActive?: boolean }) =>
      updateAdmin(id, input),
  );
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({ id, password }: { id: number; password: string }) =>
      resetAdminPassword(id, password),
  });
}

export function useChangeOwnPassword() {
  return useMutation({ mutationFn: changeOwnPassword });
}
