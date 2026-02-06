import { useQuery, useQueryClient } from "@tanstack/react-query";

export function useAuth() {
  const queryClient = useQueryClient();
  
  // Return mock user state
  return {
    user: {
      id: "static-user-id",
      firstName: "Admin",
      email: "admin@example.com"
    },
    isLoading: false,
    isAuthenticated: true,
    logout: () => {
      console.log("Mock logout");
    },
    isLoggingOut: false,
  };
}
