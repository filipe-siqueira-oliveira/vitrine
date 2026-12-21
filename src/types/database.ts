
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "administradores": {
                  Row: {
                    "criado_em": string,"email": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"email"?: string | null,"user_id": string
                  }
                  Update: {
                    "criado_em"?: string,"email"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"assinaturas": {
                  Row: {
                    "atualizado_em": string,"criado_em": string,"id": string,"id_assinatura_provedor": string | null,"id_cliente_provedor": string | null,"loja": string,"provedor": Database["public"]['Enums']["provedor_pagamento"],"proximo_vencimento": string | null,"status": Database["public"]['Enums']["status_assinatura"]
                  }
                  ComputedFields: never
                  Insert: {
                    "atualizado_em"?: string,"criado_em"?: string,"id"?: string,"id_assinatura_provedor"?: string | null,"id_cliente_provedor"?: string | null,"loja": string,"provedor": Database["public"]['Enums']["provedor_pagamento"],"proximo_vencimento"?: string | null,"status"?: Database["public"]['Enums']["status_assinatura"]
                  }
                  Update: {
                    "atualizado_em"?: string,"criado_em"?: string,"id"?: string,"id_assinatura_provedor"?: string | null,"id_cliente_provedor"?: string | null,"loja"?: string,"provedor"?: Database["public"]['Enums']["provedor_pagamento"],"proximo_vencimento"?: string | null,"status"?: Database["public"]['Enums']["status_assinatura"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "assinaturas_loja_fkey"
      columns: ["loja"]
isOneToOne: true
      referencedRelation: "lojas"
      referencedColumns: ["slug"]
    }
                  ]
                },"categorias": {
                  Row: {
                    "criado_em": string,"id": string,"loja": string,"nome": string,"ordem": number,"visivel": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"id"?: string,"loja": string,"nome": string,"ordem"?: number,"visivel"?: boolean
                  }
                  Update: {
                    "criado_em"?: string,"id"?: string,"loja"?: string,"nome"?: string,"ordem"?: number,"visivel"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "categorias_loja_fkey"
      columns: ["loja"]
isOneToOne: false
      referencedRelation: "lojas"
      referencedColumns: ["slug"]
    }
                  ]
                },"clientes": {
                  Row: {
                    "ativo": boolean,"criado_em": string,"data_inicio": string,"dia_vencimento": number,"gratuita": boolean,"id": string,"loja": string,"mensalidade": number,"observacoes": string | null,"responsavel": string | null,"ultimo_pagamento": string | null,"whatsapp_responsavel": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "ativo"?: boolean,"criado_em"?: string,"data_inicio"?: string,"dia_vencimento"?: number,"gratuita"?: boolean,"id"?: string,"loja": string,"mensalidade"?: number,"observacoes"?: string | null,"responsavel"?: string | null,"ultimo_pagamento"?: string | null,"whatsapp_responsavel"?: string | null
                  }
                  Update: {
                    "ativo"?: boolean,"criado_em"?: string,"data_inicio"?: string,"dia_vencimento"?: number,"gratuita"?: boolean,"id"?: string,"loja"?: string,"mensalidade"?: number,"observacoes"?: string | null,"responsavel"?: string | null,"ultimo_pagamento"?: string | null,"whatsapp_responsavel"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "clientes_loja_fkey"
      columns: ["loja"]
isOneToOne: true
      referencedRelation: "lojas"
      referencedColumns: ["slug"]
    }
                  ]
                },"eventos_pagamento": {
                  Row: {
                    "dados": NonNullable<Json>,"erro": string | null,"id": string,"id_evento": string | null,"loja": string | null,"processado_em": string | null,"provedor": Database["public"]['Enums']["provedor_pagamento"],"recebido_em": string,"tipo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "dados"?: NonNullable<Json>,"erro"?: string | null,"id"?: string,"id_evento"?: string | null,"loja"?: string | null,"processado_em"?: string | null,"provedor": Database["public"]['Enums']["provedor_pagamento"],"recebido_em"?: string,"tipo": string
                  }
                  Update: {
                    "dados"?: NonNullable<Json>,"erro"?: string | null,"id"?: string,"id_evento"?: string | null,"loja"?: string | null,"processado_em"?: string | null,"provedor"?: Database["public"]['Enums']["provedor_pagamento"],"recebido_em"?: string,"tipo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "eventos_pagamento_loja_fkey"
      columns: ["loja"]
isOneToOne: false
      referencedRelation: "lojas"
      referencedColumns: ["slug"]
    }
                  ]
                },"itens": {
                  Row: {
                    "atualizado_em": string,"categoria": string | null,"criado_em": string,"descricao": string | null,"disponivel": boolean,"foto": string | null,"id": string,"loja": string,"nome": string,"opcoes": Json | null,"ordem": number,"preco": number | null,"preco_promocional": number | null,"promocao": boolean,"visivel": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "atualizado_em"?: string,"categoria"?: string | null,"criado_em"?: string,"descricao"?: string | null,"disponivel"?: boolean,"foto"?: string | null,"id"?: string,"loja": string,"nome": string,"opcoes"?: Json | null,"ordem"?: number,"preco"?: number | null,"preco_promocional"?: number | null,"promocao"?: boolean,"visivel"?: boolean
                  }
                  Update: {
                    "atualizado_em"?: string,"categoria"?: string | null,"criado_em"?: string,"descricao"?: string | null,"disponivel"?: boolean,"foto"?: string | null,"id"?: string,"loja"?: string,"nome"?: string,"opcoes"?: Json | null,"ordem"?: number,"preco"?: number | null,"preco_promocional"?: number | null,"promocao"?: boolean,"visivel"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "item_categoria_existe"
      columns: ["loja","categoria"]
isOneToOne: false
      referencedRelation: "categorias"
      referencedColumns: ["loja","nome"]
    },{
      foreignKeyName: "itens_loja_fkey"
      columns: ["loja"]
isOneToOne: false
      referencedRelation: "lojas"
      referencedColumns: ["slug"]
    }
                  ]
                },"lojas": {
                  Row: {
                    "aceita_cartao": boolean,"aceita_dinheiro": boolean,"aceita_entrega": boolean,"aceita_pix": boolean,"aceita_retirada": boolean,"atualizado_em": string,"chave_pix": string | null,"cor_destaque": string | null,"cor_principal": string,"criado_em": string,"demonstracao": boolean,"descricao": string | null,"endereco": string | null,"estilo": Database["public"]['Enums']["estilo_visual"],"horario": string | null,"id": string,"instagram": string | null,"logo": string | null,"modo_pedido": Database["public"]['Enums']["modo_pedido"],"msg_contato": string | null,"msg_item": string | null,"msg_pedido_fim": string | null,"msg_pedido_inicio": string | null,"nome": string,"pede_data": boolean,"slug": string,"taxa_entrega": number | null,"whatsapp": string
                  }
                  ComputedFields: never
                  Insert: {
                    "aceita_cartao"?: boolean,"aceita_dinheiro"?: boolean,"aceita_entrega"?: boolean,"aceita_pix"?: boolean,"aceita_retirada"?: boolean,"atualizado_em"?: string,"chave_pix"?: string | null,"cor_destaque"?: string | null,"cor_principal"?: string,"criado_em"?: string,"demonstracao"?: boolean,"descricao"?: string | null,"endereco"?: string | null,"estilo"?: Database["public"]['Enums']["estilo_visual"],"horario"?: string | null,"id"?: string,"instagram"?: string | null,"logo"?: string | null,"modo_pedido"?: Database["public"]['Enums']["modo_pedido"],"msg_contato"?: string | null,"msg_item"?: string | null,"msg_pedido_fim"?: string | null,"msg_pedido_inicio"?: string | null,"nome": string,"pede_data"?: boolean,"slug": string,"taxa_entrega"?: number | null,"whatsapp": string
                  }
                  Update: {
                    "aceita_cartao"?: boolean,"aceita_dinheiro"?: boolean,"aceita_entrega"?: boolean,"aceita_pix"?: boolean,"aceita_retirada"?: boolean,"atualizado_em"?: string,"chave_pix"?: string | null,"cor_destaque"?: string | null,"cor_principal"?: string,"criado_em"?: string,"demonstracao"?: boolean,"descricao"?: string | null,"endereco"?: string | null,"estilo"?: Database["public"]['Enums']["estilo_visual"],"horario"?: string | null,"id"?: string,"instagram"?: string | null,"logo"?: string | null,"modo_pedido"?: Database["public"]['Enums']["modo_pedido"],"msg_contato"?: string | null,"msg_item"?: string | null,"msg_pedido_fim"?: string | null,"msg_pedido_inicio"?: string | null,"nome"?: string,"pede_data"?: boolean,"slug"?: string,"taxa_entrega"?: number | null,"whatsapp"?: string
                  }
                  Relationships: [
                    
                  ]
                },"membros_loja": {
                  Row: {
                    "criado_em": string,"loja": string,"papel": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"loja": string,"papel"?: string,"user_id": string
                  }
                  Update: {
                    "criado_em"?: string,"loja"?: string,"papel"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "membros_loja_loja_fkey"
      columns: ["loja"]
isOneToOne: false
      referencedRelation: "lojas"
      referencedColumns: ["slug"]
    }
                  ]
                },"pagamentos": {
                  Row: {
                    "criado_em": string,"forma": string,"id": string,"id_no_provedor": string | null,"loja": string,"mes_referencia": string,"observacao": string | null,"origem": Database["public"]['Enums']["origem_pagamento"],"pago_em": string,"valor": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"forma"?: string,"id"?: string,"id_no_provedor"?: string | null,"loja": string,"mes_referencia"?: string,"observacao"?: string | null,"origem"?: Database["public"]['Enums']["origem_pagamento"],"pago_em"?: string,"valor"?: number | null
                  }
                  Update: {
                    "criado_em"?: string,"forma"?: string,"id"?: string,"id_no_provedor"?: string | null,"loja"?: string,"mes_referencia"?: string,"observacao"?: string | null,"origem"?: Database["public"]['Enums']["origem_pagamento"],"pago_em"?: string,"valor"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "pagamentos_loja_fkey"
      columns: ["loja"]
isOneToOne: false
      referencedRelation: "lojas"
      referencedColumns: ["slug"]
    }
                  ]
                }
          }
          Views: {
            "painel_clientes": {
                  Row: {
                    "ativo": boolean,"data_inicio": string,"dia_vencimento": number,"dias_para_vencer": number | null,"gratuita": boolean,"loja": string,"mensalidade": number,"nome_loja": string,"observacoes": string | null,"pago_no_mes": boolean | null,"responsavel": string | null,"situacao": string | null,"ultimo_pagamento": string | null,"vencimento": string | null,"whatsapp_responsavel": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "clientes_loja_fkey"
      columns: ["loja"]
isOneToOne: true
      referencedRelation: "lojas"
      referencedColumns: ["slug"]
    }
                  ]
                }
          }
          Functions: {
            "definir_aparencia":
{ Args: { "p_cor_destaque": string,"p_cor_principal": string,"p_estilo": Database["public"]['Enums']["estilo_visual"],"p_loja": string }; Returns: undefined
                           },
"eh_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"hoje_brasil":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"loja_esta_ativa":
{ Args: { "p_loja": string }; Returns: boolean
                           },
"pode_editar_loja":
{ Args: { "p_loja": string }; Returns: boolean
                           },
"reordenar_categorias":
{ Args: { "p_ids": (string)[] }; Returns: undefined
                           },
"reordenar_itens":
{ Args: { "p_ids": (string)[] }; Returns: undefined
                           },
"situacao_loja":
{ Args: { "p_slug": string }; Returns: string
                           }
          }
          Enums: {
            "estilo_visual": "vibrante"|"elegante","modo_pedido": "carrinho"|"direto","origem_pagamento": "manual"|"asaas"|"mercadopago","provedor_pagamento": "asaas"|"mercadopago","status_assinatura": "pendente"|"ativa"|"atrasada"|"cancelada"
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
            "estilo_visual": ["vibrante", "elegante"],"modo_pedido": ["carrinho", "direto"],"origem_pagamento": ["manual", "asaas", "mercadopago"],"provedor_pagamento": ["asaas", "mercadopago"],"status_assinatura": ["pendente", "ativa", "atrasada", "cancelada"]
          }
        }
} as const
