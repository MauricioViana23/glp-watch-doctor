// Tipos do banco do app do paciente (GLP-1).
//
// O projeto Supabase é compartilhado com outro produto, cujas tabelas usam o
// prefixo `ph_app_v1_`. Aqui ficam apenas as tabelas `glp_*`, para o schema do
// outro produto não vazar para dentro deste repositório.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      glp_doctors: {
        Row: {
          clinic_name: string | null
          created_at: string
          full_name: string
          id: string
        }
        Insert: {
          clinic_name?: string | null
          created_at?: string
          full_name: string
          id: string
        }
        Update: {
          clinic_name?: string | null
          created_at?: string
          full_name?: string
          id?: string
        }
        Relationships: []
      }
      glp_patients: {
        Row: {
          age: number | null
          created_at: string
          doctor_id: string
          dose_mg: number
          email: string
          full_name: string
          id: string
          initial_weight: number
          medication: string
          program_duration_days: number
          program_name: string
          program_start_date: string
          reminder_enabled: boolean
          sex: string | null
          target_weight: number
          user_id: string | null
        }
        Insert: {
          age?: number | null
          created_at?: string
          doctor_id: string
          dose_mg: number
          email: string
          full_name: string
          id?: string
          initial_weight: number
          medication: string
          program_duration_days?: number
          program_name?: string
          program_start_date?: string
          reminder_enabled?: boolean
          sex?: string | null
          target_weight: number
          user_id?: string | null
        }
        Update: {
          age?: number | null
          created_at?: string
          doctor_id?: string
          dose_mg?: number
          email?: string
          full_name?: string
          id?: string
          initial_weight?: number
          medication?: string
          program_duration_days?: number
          program_name?: string
          program_start_date?: string
          reminder_enabled?: boolean
          sex?: string | null
          target_weight?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "glp_patients_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "glp_doctors"
            referencedColumns: ["id"]
          },
        ]
      }
      glp_weight_records: {
        Row: {
          created_at: string
          id: string
          patient_id: string
          recorded_on: string
          weight: number
        }
        Insert: {
          created_at?: string
          id?: string
          patient_id: string
          recorded_on: string
          weight: number
        }
        Update: {
          created_at?: string
          id?: string
          patient_id?: string
          recorded_on?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "glp_weight_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "glp_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      glp_symptoms: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          patient_id: string
          recorded_on: string
          severity: number
          type: string
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          patient_id: string
          recorded_on: string
          severity: number
          type: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          patient_id?: string
          recorded_on?: string
          severity?: number
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "glp_symptoms_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "glp_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      glp_doses: {
        Row: {
          created_at: string
          dose_mg: number
          id: string
          medication: string
          patient_id: string
          scheduled_for: string
          status: string
          time_of_day: string
        }
        Insert: {
          created_at?: string
          dose_mg: number
          id?: string
          medication: string
          patient_id: string
          scheduled_for: string
          status: string
          time_of_day?: string
        }
        Update: {
          created_at?: string
          dose_mg?: number
          id?: string
          medication?: string
          patient_id?: string
          scheduled_for?: string
          status?: string
          time_of_day?: string
        }
        Relationships: [
          {
            foreignKeyName: "glp_doses_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "glp_patients"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
