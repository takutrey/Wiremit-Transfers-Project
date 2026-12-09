import { Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { AppProvider } from "./context/AppContext.jsx";
import AppLayout from "./components/layout/AppLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Transfers from "./pages/Transfers.jsx";
import Recipients from "./pages/Recipients.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <AppProvider>
      <Toaster position="top-right" richColors closeButton />
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="transfers" element={<Transfers />} />
          <Route path="recipients" element={<Recipients />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AppProvider>
  );
}
