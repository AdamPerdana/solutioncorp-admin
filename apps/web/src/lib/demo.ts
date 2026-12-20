import { useQuery } from "@tanstack/react-query";
import { api } from "./api";

export type DemoInfo = {
  demo: boolean;
  username?: string;
  password?: string;
};

async function getDemoInfo() {
  const response = await api.get<DemoInfo>("/public/demo");
  return response.data;
}

// cuma nyala di demo.solutioncorp.id, admin asli selalu demo: false
export function useDemoInfo() {
  return useQuery({
    queryKey: ["public-demo"],
    queryFn: getDemoInfo,
    staleTime: Infinity,
  });
}
