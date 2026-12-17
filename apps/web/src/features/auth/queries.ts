import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMe, getPublicCompanyName, login, logout } from "./api";

const meQueryKey = ["auth", "me"];

// cek siapa yang lagi login (dipake RequireAuth & sidebar)
export function useMe() {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: getMe,
    retry: false,
  });
}

// login, kalau berhasil langsung simpen data admin ke cache
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    onSuccess: (admin) => {
      queryClient.setQueryData(meQueryKey, admin);
    },
  });
}

// logout, kalau berhasil kosongin semua cache
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function usePublicCompanyName() {
  return useQuery({
    queryKey: ["public-company-name"],
    queryFn: getPublicCompanyName,
  });
}
