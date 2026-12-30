export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      blogs: {
        Row: {
          id: string;
          title: string;
          slug: string;
          excerpt: string | null;
          category: string | null;
          author: string | null;
          date: string | null;
          read_time: string | null;
          image: string | null;
          meta_title: string | null;
          meta_description: string | null;
          keywords: string[] | null;
          content: Json | null;
          content_html: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          excerpt?: string | null;
          category?: string | null;
          author?: string | null;
          date?: string | null;
          read_time?: string | null;
          image?: string | null;
          meta_title?: string | null;
          meta_description?: string | null;
          keywords?: string[] | null;
          content?: Json | null;
          content_html?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          excerpt?: string | null;
          category?: string | null;
          author?: string | null;
          date?: string | null;
          read_time?: string | null;
          image?: string | null;
          meta_title?: string | null;
          meta_description?: string | null;
          keywords?: string[] | null;
          content?: Json | null;
          content_html?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          paypal_order_id: string | null;
          paypal_capture_id: string | null;
          user_id: string | null;
          customer_email: string;
          currency: string;
          subtotal: number;
          discount: number;
          total: number;
          coupon: string | null;
          status: string;
          items: Json;
          created_at: string;
          paid_at: string | null;
        };
        Insert: {
          id?: string;
          paypal_order_id?: string | null;
          paypal_capture_id?: string | null;
          user_id?: string | null;
          customer_email: string;
          currency: string;
          subtotal: number;
          discount: number;
          total: number;
          coupon?: string | null;
          status?: string;
          items: Json;
          created_at?: string;
          paid_at?: string | null;
        };
        Update: {
          id?: string;
          paypal_order_id?: string | null;
          paypal_capture_id?: string | null;
          user_id?: string | null;
          customer_email?: string;
          currency?: string;
          subtotal?: number;
          discount?: number;
          total?: number;
          coupon?: string | null;
          status?: string;
          items?: Json;
          created_at?: string;
          paid_at?: string | null;
        };
        Relationships: [];
      };
      exam_entitlements: {
        Row: {
          id: string;
          user_id: string;
          order_id: string;
          exam_id: string;
          granted_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          order_id: string;
          exam_id: string;
          granted_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          order_id?: string;
          exam_id?: string;
          granted_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "exam_entitlements_exam_id_fkey";
            columns: ["exam_id"];
            isOneToOne: false;
            referencedRelation: "exams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "exam_entitlements_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "exam_entitlements_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      exams: {
        Row: {
          id: string;
          vendor_id: string;
          slug: string;
          exam_title: string | null;
          exam_name: string | null;
          exam_code: string | null;
          price: number | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          vendor_id?: string;
          slug?: string;
          exam_title?: string | null;
          exam_name?: string | null;
          exam_code?: string | null;
          price?: number | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          vendor_id?: string;
          slug?: string;
          exam_title?: string | null;
          exam_name?: string | null;
          exam_code?: string | null;
          price?: number | null;
          created_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "exams_vendor_id_fkey";
            columns: ["vendor_id"];
            isOneToOne: false;
            referencedRelation: "vendors";
            referencedColumns: ["id"];
          },
        ];
      };
      vendors: {
        Row: {
          id: string;
          name: string;
          slug: string;
        };
        Insert: {
          id?: string;
          name?: string;
          slug?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      complete_paypal_order: {
        Args: {
          p_order_id: string;
          p_user_id: string;
          p_capture_id: string;
        };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
