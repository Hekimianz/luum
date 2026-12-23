export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {

  "public": {
          Tables: {
            "admin_activity": {
                  Row: {
                    "action": string,"actor_id": string | null,"actor_name": string,"changed_fields": (string)[],"created_at": string,"entity": string,"id": number,"new_values": NonNullable<Json>,"previous_values": NonNullable<Json>,"record_key": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"actor_name": string,"changed_fields"?: (string)[],"created_at"?: string,"entity": string,"id"?: never,"new_values"?: NonNullable<Json>,"previous_values"?: NonNullable<Json>,"record_key": string
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"actor_name"?: string,"changed_fields"?: (string)[],"created_at"?: string,"entity"?: string,"id"?: never,"new_values"?: NonNullable<Json>,"previous_values"?: NonNullable<Json>,"record_key"?: string
                  }
                  Relationships: [

                  ]
                },"administrators": {
                  Row: {
                    "created_at": string,"display_name": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_name"?: string | null,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"display_name"?: string | null,"user_id"?: string
                  }
                  Relationships: [

                  ]
                },"collections": {
                  Row: {
                    "id": string,"name": string,"published": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"name": string,"published"?: boolean
                  }
                  Update: {
                    "id"?: string,"name"?: string,"published"?: boolean
                  }
                  Relationships: [

                  ]
                },"customers": {
                  Row: {
                    "created_at": string,"email": string | null,"id": string,"instagram": string,"name": string | null,"notes": string | null,"phone": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email"?: string | null,"id"?: string,"instagram": string,"name"?: string | null,"notes"?: string | null,"phone"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"email"?: string | null,"id"?: string,"instagram"?: string,"name"?: string | null,"notes"?: string | null,"phone"?: string | null
                  }
                  Relationships: [

                  ]
                },"discounts": {
                  Row: {
                    "active": boolean,"amount": number,"code": string,"ends_on": string | null,"kind": Database["public"]['Enums']["discount_kind"],"minimum_centavos": number,"starts_on": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"amount": number,"code": string,"ends_on"?: string | null,"kind": Database["public"]['Enums']["discount_kind"],"minimum_centavos"?: number,"starts_on"?: string | null
                  }
                  Update: {
                    "active"?: boolean,"amount"?: number,"code"?: string,"ends_on"?: string | null,"kind"?: Database["public"]['Enums']["discount_kind"],"minimum_centavos"?: number,"starts_on"?: string | null
                  }
                  Relationships: [

                  ]
                },"filament_batches": {
                  Row: {
                    "available_grams": number | null,"color_id": string,"id": string,"lot": string,"material_code": string,"physical_grams": number,"reserved_grams": number
                  }
                  ComputedFields: never
                  Insert: {
                    "available_grams"?: never,"color_id": string,"id"?: string,"lot": string,"material_code"?: string,"physical_grams"?: number,"reserved_grams"?: number
                  }
                  Update: {
                    "available_grams"?: never,"color_id"?: string,"id"?: string,"lot"?: string,"material_code"?: string,"physical_grams"?: number,"reserved_grams"?: number
                  }
                  Relationships: [

                  ]
                },"filament_movements": {
                  Row: {
                    "actor_id": string,"actor_name": string | null,"batch_id": string,"created_at": string,"grams": number,"id": string,"note": string,"operation": Database["public"]['Enums']["filament_operation"],"reservation_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id": string,"actor_name"?: string | null,"batch_id": string,"created_at"?: string,"grams": number,"id": string,"note": string,"operation": Database["public"]['Enums']["filament_operation"],"reservation_id"?: string | null
                  }
                  Update: {
                    "actor_id"?: string,"actor_name"?: string | null,"batch_id"?: string,"created_at"?: string,"grams"?: number,"id"?: string,"note"?: string,"operation"?: Database["public"]['Enums']["filament_operation"],"reservation_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "filament_movements_batch_id_fkey"
      columns: ["batch_id"]
isOneToOne: false
      referencedRelation: "filament_batches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "filament_movements_reservation_id_fkey"
      columns: ["reservation_id"]
isOneToOne: true
      referencedRelation: "filament_movements"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "filament_movements_reservation_id_fkey"
      columns: ["reservation_id"]
isOneToOne: true
      referencedRelation: "open_filament_reservations"
      referencedColumns: ["id"]
    }
                  ]
                },"order_events": {
                  Row: {
                    "actor_id": string,"actor_name": string | null,"created_at": string,"event": string,"fulfillment": Database["public"]['Enums']["fulfillment_state"],"id": string,"order_id": string,"payment": Database["public"]['Enums']["payment_state"],"task_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id": string,"actor_name"?: string | null,"created_at"?: string,"event": string,"fulfillment": Database["public"]['Enums']["fulfillment_state"],"id"?: string,"order_id": string,"payment": Database["public"]['Enums']["payment_state"],"task_id"?: string | null
                  }
                  Update: {
                    "actor_id"?: string,"actor_name"?: string | null,"created_at"?: string,"event"?: string,"fulfillment"?: Database["public"]['Enums']["fulfillment_state"],"id"?: string,"order_id"?: string,"payment"?: Database["public"]['Enums']["payment_state"],"task_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_events_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_events_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "production_tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"order_items": {
                  Row: {
                    "collection_name": string,"color_id": string,"description": string,"dimensions": string | null,"filament_grams": number,"id": string,"manufacturing_days": number | null,"order_id": string,"price_centavos": number,"print_minutes": number | null,"product_name": string,"quantity": number,"size_label": string,"variant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "collection_name": string,"color_id": string,"description": string,"dimensions"?: string | null,"filament_grams": number,"id"?: string,"manufacturing_days"?: number | null,"order_id": string,"price_centavos": number,"print_minutes"?: number | null,"product_name": string,"quantity": number,"size_label": string,"variant_id": string
                  }
                  Update: {
                    "collection_name"?: string,"color_id"?: string,"description"?: string,"dimensions"?: string | null,"filament_grams"?: number,"id"?: string,"manufacturing_days"?: number | null,"order_id"?: string,"price_centavos"?: number,"print_minutes"?: number | null,"product_name"?: string,"quantity"?: number,"size_label"?: string,"variant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: false
      referencedRelation: "product_variants"
      referencedColumns: ["id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "channel": Database["public"]['Enums']["order_channel"],"contact": string,"created_at": string,"customer_id": string | null,"delivery": string,"discount_centavos": number,"discount_code": string | null,"fulfillment": Database["public"]['Enums']["fulfillment_state"],"id": string,"paid_at": string | null,"payment": Database["public"]['Enums']["payment_state"],"shipping_centavos": number,"total_centavos": number
                  }
                  ComputedFields: never
                  Insert: {
                    "channel": Database["public"]['Enums']["order_channel"],"contact": string,"created_at"?: string,"customer_id"?: string | null,"delivery": string,"discount_centavos"?: number,"discount_code"?: string | null,"fulfillment"?: Database["public"]['Enums']["fulfillment_state"],"id": string,"paid_at"?: string | null,"payment"?: Database["public"]['Enums']["payment_state"],"shipping_centavos": number,"total_centavos": number
                  }
                  Update: {
                    "channel"?: Database["public"]['Enums']["order_channel"],"contact"?: string,"created_at"?: string,"customer_id"?: string | null,"delivery"?: string,"discount_centavos"?: number,"discount_code"?: string | null,"fulfillment"?: Database["public"]['Enums']["fulfillment_state"],"id"?: string,"paid_at"?: string | null,"payment"?: Database["public"]['Enums']["payment_state"],"shipping_centavos"?: number,"total_centavos"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "orders_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customer_directory"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_discount_code_fkey"
      columns: ["discount_code"]
isOneToOne: false
      referencedRelation: "discounts"
      referencedColumns: ["code"]
    }
                  ]
                },"print_attempts": {
                  Row: {
                    "actual_grams": number | null,"actual_minutes": number | null,"approved": boolean | null,"failure_reason": string | null,"finished_at": string | null,"id": string,"inspected_at": string | null,"reservation_id": string,"started_at": string,"task_id": string,"waste_grams": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actual_grams"?: number | null,"actual_minutes"?: number | null,"approved"?: boolean | null,"failure_reason"?: string | null,"finished_at"?: string | null,"id"?: string,"inspected_at"?: string | null,"reservation_id": string,"started_at"?: string,"task_id": string,"waste_grams"?: number | null
                  }
                  Update: {
                    "actual_grams"?: number | null,"actual_minutes"?: number | null,"approved"?: boolean | null,"failure_reason"?: string | null,"finished_at"?: string | null,"id"?: string,"inspected_at"?: string | null,"reservation_id"?: string,"started_at"?: string,"task_id"?: string,"waste_grams"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "print_attempts_reservation_id_fkey"
      columns: ["reservation_id"]
isOneToOne: true
      referencedRelation: "filament_movements"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "print_attempts_reservation_id_fkey"
      columns: ["reservation_id"]
isOneToOne: true
      referencedRelation: "open_filament_reservations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "print_attempts_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "production_tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"product_images": {
                  Row: {
                    "alt": string,"color_id": string,"object_path": string,"position": number,"product_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "alt": string,"color_id": string,"object_path": string,"position"?: number,"product_id": string
                  }
                  Update: {
                    "alt"?: string,"color_id"?: string,"object_path"?: string,"position"?: number,"product_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_images_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_variants": {
                  Row: {
                    "available": boolean,"color_id": string,"dimensions": string | null,"id": string,"manufacturing_days": number | null,"price_centavos": number,"product_id": string,"size_label": string
                  }
                  ComputedFields: never
                  Insert: {
                    "available"?: boolean,"color_id": string,"dimensions"?: string | null,"id"?: string,"manufacturing_days"?: number | null,"price_centavos": number,"product_id": string,"size_label": string
                  }
                  Update: {
                    "available"?: boolean,"color_id"?: string,"dimensions"?: string | null,"id"?: string,"manufacturing_days"?: number | null,"price_centavos"?: number,"product_id"?: string,"size_label"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_variants_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"production_tasks": {
                  Row: {
                    "id": string,"item_id": string,"priority": boolean,"purchased_at": string,"reservation_id": string | null,"state": Database["public"]['Enums']["task_state"],"unit": number,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"item_id": string,"priority"?: boolean,"purchased_at": string,"reservation_id"?: string | null,"state"?: Database["public"]['Enums']["task_state"],"unit": number,"version"?: number
                  }
                  Update: {
                    "id"?: string,"item_id"?: string,"priority"?: boolean,"purchased_at"?: string,"reservation_id"?: string | null,"state"?: Database["public"]['Enums']["task_state"],"unit"?: number,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "production_tasks_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "order_items"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "production_tasks_reservation_id_fkey"
      columns: ["reservation_id"]
isOneToOne: true
      referencedRelation: "filament_movements"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "production_tasks_reservation_id_fkey"
      columns: ["reservation_id"]
isOneToOne: true
      referencedRelation: "open_filament_reservations"
      referencedColumns: ["id"]
    }
                  ]
                },"products": {
                  Row: {
                    "collection_id": string,"description": string,"id": string,"name": string,"position": number,"published": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "collection_id": string,"description": string,"id"?: string,"name": string,"position"?: number,"published"?: boolean
                  }
                  Update: {
                    "collection_id"?: string,"description"?: string,"id"?: string,"name"?: string,"position"?: number,"published"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "products_collection_id_fkey"
      columns: ["collection_id"]
isOneToOne: false
      referencedRelation: "collections"
      referencedColumns: ["id"]
    }
                  ]
                },"variant_production": {
                  Row: {
                    "filament_grams": number | null,"print_minutes": number | null,"variant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "filament_grams"?: number | null,"print_minutes"?: number | null,"variant_id": string
                  }
                  Update: {
                    "filament_grams"?: number | null,"print_minutes"?: number | null,"variant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "variant_production_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: true
      referencedRelation: "product_variants"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "customer_directory": {
                  Row: {
                    "id": string,"instagram": string,"last_order": string | null,"name": string | null,"paid_orders": number,"spent_centavos": number
                  }
                  ComputedFields: never
                  Relationships: [

                  ]
                },"open_filament_reservations": {
                  Row: {
                    "batch_id": string,"created_at": string,"grams": number,"id": string,"note": string
                  }
                  ComputedFields: never
                  Insert: {
                           "batch_id"?: string | null,"created_at"?: string | null,"grams"?: number | null,"id"?: string | null,"note"?: string | null
                         }
                        Update: {
                           "batch_id"?: string | null,"created_at"?: string | null,"grams"?: number | null,"id"?: string | null,"note"?: string | null
                         }
                        Relationships: [
                    {
      foreignKeyName: "filament_movements_batch_id_fkey"
      columns: ["batch_id"]
isOneToOne: false
      referencedRelation: "filament_batches"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "advance_order":
{ Args: { "p_order": string,"p_target": Database["public"]['Enums']["fulfillment_state"] }; Returns: undefined
                           },
"change_production_task":
{ Args: { "p_action": string,"p_batch"?: string,"p_grams"?: number,"p_minutes"?: number,"p_reason"?: string,"p_task": string,"p_version": number,"p_waste"?: number }; Returns: undefined
                           },
"confirm_instagram_payment":
{ Args: { "p_batches": Json,"p_order": string }; Returns: undefined
                           },
"create_instagram_order":
{ Args: { "p_code"?: string,"p_contact": string,"p_delivery": string,"p_id": string,"p_lines": Json,"p_shipping": number }; Returns: string
                           },
"discount_quote":
{ Args: { "p_code": string,"p_subtotal": number }; Returns: number
                           },
"is_administrator":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"record_admin_access":
{ Args: { "p_action": string }; Returns: undefined
                           },
"record_filament":
{ Args: { "p_batch_id"?: string,"p_color"?: string,"p_grams"?: number,"p_id": string,"p_lot"?: string,"p_note": string,"p_operation": Database["public"]['Enums']["filament_operation"],"p_reservation_id"?: string }; Returns: string
                           },
"sales_report":
{ Args: { "p_from"?: string,"p_until"?: string }; Returns: {
              "category": string,"label": string,"orders": number,"sales": number,"savings": number,"shipping": number,"units": number
            }[]
                           },
"save_variant":
{ Args: { "p_available": boolean,"p_color": string,"p_days"?: number,"p_dimensions"?: string,"p_grams"?: number,"p_id"?: string,"p_minutes"?: number,"p_price": number,"p_product_id": string,"p_size": string }; Returns: string
                           }
          }
          Enums: {
            "discount_kind": "percent"|"fixed","filament_operation": "receive"|"consume"|"waste"|"reserve"|"release"|"use_reserved","fulfillment_state": "pending"|"confirmed"|"production"|"inspection"|"ready"|"shipped"|"delivered"|"cancelled","order_channel": "instagram"|"online","payment_state": "pending"|"paid","task_state": "queued"|"printing"|"inspection"|"failed"|"approved"|"cancelled"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "discount_kind": ["percent", "fixed"],"filament_operation": ["receive", "consume", "waste", "reserve", "release", "use_reserved"],"fulfillment_state": ["pending", "confirmed", "production", "inspection", "ready", "shipped", "delivered", "cancelled"],"order_channel": ["instagram", "online"],"payment_state": ["pending", "paid"],"task_state": ["queued", "printing", "inspection", "failed", "approved", "cancelled"]
          }
        }
} as const
