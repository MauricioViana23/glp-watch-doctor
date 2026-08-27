import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import PatientProfile from "./pages/PatientProfile";
import NotFound from "./pages/NotFound";
import Resumo from "./pages/patient-app/Resumo";
import Tratamento from "./pages/patient-app/Tratamento";
import Evolucao from "./pages/patient-app/Evolucao";
import Perfil from "./pages/patient-app/Perfil";
import Medico from "./pages/patient-app/Medico";
import MedicoPaciente from "./pages/patient-app/MedicoPaciente";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/patients" element={<Patients />} />
          <Route path="/patients/:id" element={<PatientProfile />} />

          {/* App do paciente (mobile-only) */}
          <Route path="/app" element={<Resumo />} />
          <Route path="/app/tratamento" element={<Tratamento />} />
          <Route path="/app/evolucao" element={<Evolucao />} />
          <Route path="/app/perfil" element={<Perfil />} />

          {/* Visão do médico sobre o que o paciente registrou no app */}
          <Route path="/medico" element={<Medico />} />
          <Route path="/medico/:id" element={<MedicoPaciente />} />

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;