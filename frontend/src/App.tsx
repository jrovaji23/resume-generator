import { BrowserRouter, useRoutes } from "react-router-dom";
import { routes } from "@/router/router.config.tsx";
import { AuthProvider } from "@/auth/AuthContext.tsx";
import { Toaster } from "react-hot-toast";

function Router() {
  return useRoutes(routes);
}

function App() {
  return (
    <>
      <BrowserRouter>
        <AuthProvider>
          <Router />
        </AuthProvider>
      </BrowserRouter>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#fff",
            color: "var(--color-text)",
          },
          success: {
            icon: (
              <i
                className="pi pi-check-circle"
                style={{ fontSize: "1.25rem", color: "var(--color-primary)" }}
              />
            ),
          },
          error: {
            icon: (
              <i
                className="pi pi-times-circle"
                style={{ fontSize: "1.25rem", color: "#dc2626" }}
              />
            ),
          },
        }}
      />
    </>
  );
}

export default App;
