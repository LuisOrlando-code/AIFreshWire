export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      ai_article_sources: {
        Row: {
          article_id: string | null
          created_at: string | null
          id: string
          published_at: string
          source_domain: string | null
          source_name: string
          source_type: string
          source_url: string
        }
        Insert: {
          article_id?: string | null
          created_at?: string | null
          id?: string
          published_at: string
          source_domain?: string | null
          source_name: string
          source_type: string
          source_url: string
        }
        Update: {
          article_id?: string | null
          created_at?: string | null
          id?: string
          published_at?: string
          source_domain?: string | null
          source_name?: string
          source_type?: string
          source_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_article_sources_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "ai_articles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_articles: {
        Row: {
          category: string
          ai_relevance_reason: string | null
          ai_relevance_score: number
          company: string | null
          content_origin: string
          confidence_score: number | null
          created_at: string | null
          dek: string | null
          fetched_at: string | null
          id: string
          impact_score: number | null
          is_corroborated: boolean | null
          is_official_source: boolean | null
          is_primary_source: boolean | null
          is_sponsored: boolean
          is_speculative: boolean | null
          is_featured: boolean | null
          is_ai_first: boolean
          key_takeaways: string[] | null
          homepage_visibility_reason: string | null
          last_checked_at: string | null
          model_name: string | null
          published_at: string
          raw_provider: string
          related_companies: string[] | null
          related_models: string[] | null
          signal_score: number | null
          signal_tags: string[] | null
          slug: string
          source_count: number | null
          source_domain: string | null
          source_name: string
          source_type: string
          source_url: string | null
          sponsor_name: string | null
          sponsor_url: string | null
          sponsorship_disclosure: string | null
          summary: string | null
          title: string
          updated_at: string | null
          url: string
          verification_status: string | null
          why_it_matters: string[] | null
        }
        Insert: {
          category: string
          ai_relevance_reason?: string | null
          ai_relevance_score?: number
          company?: string | null
          content_origin?: string
          confidence_score?: number | null
          created_at?: string | null
          dek?: string | null
          fetched_at?: string | null
          id: string
          impact_score?: number | null
          is_corroborated?: boolean | null
          is_official_source?: boolean | null
          is_primary_source?: boolean | null
          is_sponsored?: boolean
          is_speculative?: boolean | null
          is_featured?: boolean | null
          is_ai_first?: boolean
          key_takeaways?: string[] | null
          homepage_visibility_reason?: string | null
          last_checked_at?: string | null
          model_name?: string | null
          published_at: string
          raw_provider: string
          related_companies?: string[] | null
          related_models?: string[] | null
          signal_score?: number | null
          signal_tags?: string[] | null
          slug: string
          source_count?: number | null
          source_domain?: string | null
          source_name: string
          source_type: string
          source_url?: string | null
          sponsor_name?: string | null
          sponsor_url?: string | null
          sponsorship_disclosure?: string | null
          summary?: string | null
          title: string
          updated_at?: string | null
          url: string
          verification_status?: string | null
          why_it_matters?: string[] | null
        }
        Update: {
          category?: string
          ai_relevance_reason?: string | null
          ai_relevance_score?: number
          company?: string | null
          content_origin?: string
          confidence_score?: number | null
          created_at?: string | null
          dek?: string | null
          fetched_at?: string | null
          id?: string
          impact_score?: number | null
          is_corroborated?: boolean | null
          is_official_source?: boolean | null
          is_primary_source?: boolean | null
          is_sponsored?: boolean
          is_speculative?: boolean | null
          is_featured?: boolean | null
          is_ai_first?: boolean
          key_takeaways?: string[] | null
          homepage_visibility_reason?: string | null
          last_checked_at?: string | null
          model_name?: string | null
          published_at?: string
          raw_provider?: string
          related_companies?: string[] | null
          related_models?: string[] | null
          signal_score?: number | null
          signal_tags?: string[] | null
          slug?: string
          source_count?: number | null
          source_domain?: string | null
          source_name?: string
          source_type?: string
          source_url?: string | null
          sponsor_name?: string | null
          sponsor_url?: string | null
          sponsorship_disclosure?: string | null
          summary?: string | null
          title?: string
          updated_at?: string | null
          url?: string
          verification_status?: string | null
          why_it_matters?: string[] | null
        }
        Relationships: []
      }
      ai_briefings: {
        Row: {
          briefing_date: string
          company_move_id: string | null
          created_at: string | null
          id: string
          model_update_id: string | null
          policy_story_id: string | null
          research_story_id: string | null
          summary: string | null
          title: string
          tool_story_id: string | null
          top_story_ids: string[] | null
          updated_at: string | null
          what_to_watch_next: string[] | null
        }
        Insert: {
          briefing_date: string
          company_move_id?: string | null
          created_at?: string | null
          id?: string
          model_update_id?: string | null
          policy_story_id?: string | null
          research_story_id?: string | null
          summary?: string | null
          title: string
          tool_story_id?: string | null
          top_story_ids?: string[] | null
          updated_at?: string | null
          what_to_watch_next?: string[] | null
        }
        Update: {
          briefing_date?: string
          company_move_id?: string | null
          created_at?: string | null
          id?: string
          model_update_id?: string | null
          policy_story_id?: string | null
          research_story_id?: string | null
          summary?: string | null
          title?: string
          tool_story_id?: string | null
          top_story_ids?: string[] | null
          updated_at?: string | null
          what_to_watch_next?: string[] | null
        }
        Relationships: []
      }
      ai_enrichment_cache: {
        Row: {
          article_id: string | null
          confidence_notes: string | null
          created_at: string | null
          id: string
          key_takeaways: string[] | null
          method: string
          model: string | null
          updated_at: string | null
          why_it_matters: string[] | null
        }
        Insert: {
          article_id?: string | null
          confidence_notes?: string | null
          created_at?: string | null
          id?: string
          key_takeaways?: string[] | null
          method: string
          model?: string | null
          updated_at?: string | null
          why_it_matters?: string[] | null
        }
        Update: {
          article_id?: string | null
          confidence_notes?: string | null
          created_at?: string | null
          id?: string
          key_takeaways?: string[] | null
          method?: string
          model?: string | null
          updated_at?: string | null
          why_it_matters?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_enrichment_cache_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "ai_articles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_fetch_runs: {
        Row: {
          articles_fetched: number | null
          articles_inserted: number | null
          articles_updated: number | null
          completed_at: string | null
          created_at: string | null
          error_message: string | null
          finished_at: string | null
          id: string
          items_fetched: number | null
          items_inserted: number | null
          items_updated: number | null
          provider: string
          started_at: string
          status: string
        }
        Insert: {
          articles_fetched?: number | null
          articles_inserted?: number | null
          articles_updated?: number | null
          completed_at?: string | null
          created_at?: string | null
          error_message?: string | null
          finished_at?: string | null
          id?: string
          items_fetched?: number | null
          items_inserted?: number | null
          items_updated?: number | null
          provider: string
          started_at: string
          status: string
        }
        Update: {
          articles_fetched?: number | null
          articles_inserted?: number | null
          articles_updated?: number | null
          completed_at?: string | null
          created_at?: string | null
          error_message?: string | null
          finished_at?: string | null
          id?: string
          items_fetched?: number | null
          items_inserted?: number | null
          items_updated?: number | null
          provider?: string
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      ai_sources: {
        Row: {
          base_url: string | null
          created_at: string | null
          domain: string | null
          id: string
          is_official: boolean | null
          name: string
          reliability_tier: string
          source_type: string
          updated_at: string | null
        }
        Insert: {
          base_url?: string | null
          created_at?: string | null
          domain?: string | null
          id?: string
          is_official?: boolean | null
          name: string
          reliability_tier: string
          source_type: string
          updated_at?: string | null
        }
        Update: {
          base_url?: string | null
          created_at?: string | null
          domain?: string | null
          id?: string
          is_official?: boolean | null
          name?: string
          reliability_tier?: string
          source_type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      ai_story_clusters: {
        Row: {
          category: string
          cluster_slug: string
          cluster_title: string
          company: string | null
          confidence_score: number | null
          created_at: string | null
          highest_signal_score: number | null
          id: string
          last_seen_at: string | null
          model_name: string | null
          normalized_key: string
          primary_article_id: string | null
          source_count: number | null
          updated_at: string | null
        }
        Insert: {
          category: string
          cluster_slug: string
          cluster_title: string
          company?: string | null
          confidence_score?: number | null
          created_at?: string | null
          highest_signal_score?: number | null
          id?: string
          last_seen_at?: string | null
          model_name?: string | null
          normalized_key: string
          primary_article_id?: string | null
          source_count?: number | null
          updated_at?: string | null
        }
        Update: {
          category?: string
          cluster_slug?: string
          cluster_title?: string
          company?: string | null
          confidence_score?: number | null
          created_at?: string | null
          highest_signal_score?: number | null
          id?: string
          last_seen_at?: string | null
          model_name?: string | null
          normalized_key?: string
          primary_article_id?: string | null
          source_count?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_story_clusters_primary_article_id_fkey"
            columns: ["primary_article_id"]
            isOneToOne: false
            referencedRelation: "ai_articles"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          created_at: string | null
          email: string
          id: string
          source_page: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          source_page?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          source_page?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      sponsor_inquiries: {
        Row: {
          budget_range: string | null
          campaign_goal: string
          company: string
          created_at: string
          email: string
          id: string
          message: string | null
          name: string
          status: string
          updated_at: string
          website: string | null
        }
        Insert: {
          budget_range?: string | null
          campaign_goal: string
          company: string
          created_at?: string
          email: string
          id?: string
          message?: string | null
          name: string
          status?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          budget_range?: string | null
          campaign_goal?: string
          company?: string
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          name?: string
          status?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      pro_waitlist: {
        Row: {
          created_at: string
          email: string
          id: string
          updated_at: string
          use_case: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          updated_at?: string
          use_case?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          updated_at?: string
          use_case?: string | null
        }
        Relationships: []
      }
      b2b_inquiries: {
        Row: {
          budget_range: string | null
          company: string
          created_at: string
          email: string
          id: string
          message: string | null
          name: string
          status: string
          team_size: string | null
          updated_at: string
          use_case: string
        }
        Insert: {
          budget_range?: string | null
          company: string
          created_at?: string
          email: string
          id?: string
          message?: string | null
          name: string
          status?: string
          team_size?: string | null
          updated_at?: string
          use_case: string
        }
        Update: {
          budget_range?: string | null
          company?: string
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          name?: string
          status?: string
          team_size?: string | null
          updated_at?: string
          use_case?: string
        }
        Relationships: []
      }
      tool_submissions: {
        Row: {
          category: string
          company_name: string | null
          contact_email: string
          contact_name: string
          created_at: string
          description: string
          id: string
          is_paid_submission_interest: boolean
          launch_date: string | null
          message: string | null
          status: string
          tool_name: string
          updated_at: string
          website: string
        }
        Insert: {
          category: string
          company_name?: string | null
          contact_email: string
          contact_name: string
          created_at?: string
          description: string
          id?: string
          is_paid_submission_interest?: boolean
          launch_date?: string | null
          message?: string | null
          status?: string
          tool_name: string
          updated_at?: string
          website: string
        }
        Update: {
          category?: string
          company_name?: string | null
          contact_email?: string
          contact_name?: string
          created_at?: string
          description?: string
          id?: string
          is_paid_submission_interest?: boolean
          launch_date?: string | null
          message?: string | null
          status?: string
          tool_name?: string
          updated_at?: string
          website?: string
        }
        Relationships: []
      }
      blog_drafts: {
        Row: {
          id: string
          title: string
          slug: string
          meta_title: string | null
          meta_description: string | null
          excerpt: string | null
          body_markdown: string
          source_urls: string[] | null
          source_article_ids: string[] | null
          ai_model_provider: string | null
          ai_model_name: string
          prompt_version: string
          generated_at: string | null
          approved_at: string | null
          human_review_required: boolean | null
          status: "draft" | "review" | "approved" | "published" | "rejected" | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          title: string
          slug: string
          meta_title?: string | null
          meta_description?: string | null
          excerpt?: string | null
          body_markdown: string
          source_urls?: string[] | null
          source_article_ids?: string[] | null
          ai_model_provider?: string | null
          ai_model_name: string
          prompt_version: string
          generated_at?: string | null
          approved_at?: string | null
          human_review_required?: boolean | null
          status?: "draft" | "review" | "approved" | "published" | "rejected" | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          meta_title?: string | null
          meta_description?: string | null
          excerpt?: string | null
          body_markdown?: string
          source_urls?: string[] | null
          source_article_ids?: string[] | null
          ai_model_provider?: string | null
          ai_model_name?: string
          prompt_version?: string
          generated_at?: string | null
          approved_at?: string | null
          human_review_required?: boolean | null
          status?: "draft" | "review" | "approved" | "published" | "rejected" | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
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

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
