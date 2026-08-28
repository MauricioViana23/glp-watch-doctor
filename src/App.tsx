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
import MedicoNovoPaciente from "./pages/patient-app/MedicoNovoPaciente";
import Entrar from "./pages/patient-app/Entrar";
import Comecar from "./pages/patient-app/Comecar";
import { RequireRole } from "@/components/patient-app/RequireRole";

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

          {/* Entrada e onboarding */}
          <Route path="/entrar" element={<Entrar />} />
          <Route path="/comecar" element={<Comecar />} />

          {/* App do paciente (mobile-only) */}
          <Route path="/app" element={<RequireRole role="patient"><Resumo /></RequireRole>} />
          <Route path="/app/tratamento" element={<RequireRole role="patient"><Tratamento /></RequireRole>} />
          <Route path="/app/evolucao" element={<RequireRole role="patient"><Evolucao /></RequireRole>} />
          <Route path="/app/perfil" element={<RequireRole role="patient"><Perfil /></RequireRole>} />

          {/* Visão do médico sobre o que o paciente registrou no app */}
          <Route path="/medico" element={<RequireRole role="doctor"><Medico /></RequireRole>} />
          <Route path="/medico/novo" element={<RequireRole role="doctor"><MedicoNovoPaciente /></RequireRole>} />
          <Route path="/medico/:id" element={<RequireRole role="doctor"><MedicoPaciente /></RequireRole>} />

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;