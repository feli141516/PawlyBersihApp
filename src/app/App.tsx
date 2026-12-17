import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { trackPageView } from "../lib/analytics";
import { CleanMateProvider } from "../state/CleanMateContext";
import { router } from "./routes";

export default function App() {
  useEffect(() => {
    trackPageView(router.state.location.pathname);
    return router.subscribe((state) => trackPageView(state.location.pathname));
  }, []);

  return (
    <CleanMateProvider>
      <RouterProvider router={router} />
    </CleanMateProvider>
  );
}
