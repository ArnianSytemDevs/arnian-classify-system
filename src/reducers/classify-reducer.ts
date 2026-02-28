import type { ChangeEvent } from "react";
// Importamos Entries en lugar de Entry, y agregamos Supplier
import type { Entries, Supplier } from "../types/collections"; 
import { v4 as uuidv4 } from "uuid";

// 1. ELIMINAMOS TODOS LOS ANY. Tipamos estrictamente el modelo plano de la UI.
export type ClassifyProductForm = {
  public_key: string;
  id_product: string; // ID de la versión vigente del producto
  name: string;
  lote: string;
  batch: string;
  quantity: number;
  id_supplier: string;
  origin_country: string; // Sugiero manejarlo como string en UI y parsear a JSON al guardar
  seller_country: string; // Mapea a 'origin_seller' en DB
  weight: number;
  net_weight: number;
  type_weight: string;
  brand: string;
  model: string;
  serial_number: string;
  unit_price: number;
  unit_weight: string;
  tariff_fraction: string;
  description: string;
  comments: string;
  parts_number: string; // Mapea a 'part_number'
  item: string;
  lumps: number;
  supplier?: Supplier | null; // Tipado correcto
  
  // Flags de UI y sincronización
  edit: boolean;
  synced?: boolean;
  syncError?: string | null;
  id_pocketbase?: string | null;
  
  // Flags logísticos
  damage: boolean;       // Mapea a 'is_damage' en DB
  is_outrank: boolean;
  is_shortage: boolean;
};

export type ClassifyActions =
  | { type: "set-entry"; payload: { entry: Entries } }
  | { type: "add-product"; payload: { public_key: string } }
  | { type: "edit-product"; payload: { public_key: string; updatedData: Partial<ClassifyProductForm> } }
  | { type: "remove-product"; payload: { public_key: string } }
  | { type: "set-product-data"; payload: { public_key: string; classifyProduct: Partial<ClassifyProductForm> } }
  | { type: "change-input-product"; payload: { public_key: string; e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> } }
  | { type: "change-select-product"; payload: { public_key: string; e: React.ChangeEvent<HTMLSelectElement> } }
  | { type: "change-autocomplete-product"; payload: { public_key: string; field: keyof ClassifyProductForm; value: any } }
  | { type: "change-country-product"; payload: { public_key: string; field: keyof ClassifyProductForm; value: string } }
  | { type: "set-edit-data"; payload: { public_key: string } }
  | { type: "set-product-classify-data"; payload: { products: ClassifyProductForm[] } }
  | { type: "update-entry-financials"; payload: Partial<Entries> }
  | { type: "change-damage"; payload: { e: ChangeEvent<HTMLInputElement>; productId: string } } // Corregido typo damaage -> damage
  | { type: "clear-all" };

export type ClassifyState = {
  entrySelected: Entries; // Actualizado a Entries
  products: ClassifyProductForm[];
};

// 2. Estado Inicial Actualizado al esquema de Entries
export const ClassifyInitialState: ClassifyState = {
  entrySelected: {
    id: "",
    public_key: "",
    idempotency_key: "", // Requerido por el nuevo esquema
    id_company: "",      // Requerido por el nuevo esquema
    id_author: "",
    id_tax: "",
    invoice_number: "",
    id_supplier: "",
    id_client: "",
    file: [],            // Corregido de null a array
    is_disabled: false,
    id_status: "",
    created: "",
    updated: "",
    subtotal: 0,
    packing_price: 0,
    other_price: 0,
    total: 0,
    total_limbs: 0,
    net_weight_total: 0,
    is_reviewed: false,
    is_classify: false,
    id_load: "",
  },
  products: [],
};

// 3. El Reducer
export const ClassifyReducer = (
  state: ClassifyState = ClassifyInitialState,
  action: ClassifyActions
): ClassifyState => {
  switch (action.type) {
    case "set-entry":
      return { ...state, entrySelected: action.payload.entry };

    case "add-product":
      return {
        ...state,
        products: [
          ...state.products,
          {
            public_key: action.payload.public_key,
            id_product: "",
            name: "",
            lote: "",
            batch: "",
            quantity: 0,
            id_supplier: "",
            origin_country: "",
            seller_country: "",
            weight: 0,
            net_weight: 0,
            type_weight: "",
            brand: "",
            model: "",
            serial_number: "",
            unit_price: 0,
            unit_weight: "",
            tariff_fraction: "", 
            parts_number: "",    
            comments: "",
            description: "",     // ¡AQUÍ ESTÁ EL CAMPO FALTANTE!
            item: "",
            lumps: 0,
            edit: true,
            damage: false,
            is_outrank: false,
            is_shortage: false,
          },
        ],
      };

    case "edit-product":
      return {
        ...state,
        products: state.products.map((p) =>
          p.public_key === action.payload.public_key
            ? { ...p, ...action.payload.updatedData }
            : p
        ),
      };

    case "change-input-product": {
      const { public_key, e } = action.payload;
      const target = e.target as HTMLInputElement;
      const { name, value, type, checked } = target;

      return {
        ...state,
        products: state.products.map((p) =>
          p.public_key === public_key
            ? {
                ...p,
                [name]: type === "checkbox" ? checked : type === "number" ? (value === "" ? 0 : Number(value)) : value,
              }
            : p
        ),
      };
    }

    case "change-select-product": {
      const { public_key, e } = action.payload;
      const { name, value } = e.target;
      return {
        ...state,
        products: state.products.map((p) =>
          p.public_key === public_key ? { ...p, [name]: value } : p
        ),
      };
    }

    case "change-autocomplete-product": {
      const { public_key, field, value } = action.payload;
      return {
        ...state,
        products: state.products.map((p) =>
          p.public_key === public_key ? { ...p, [field]: value } : p
        ),
      };
    }

    case "change-country-product": {
      const { public_key, field, value } = action.payload;
      return {
        ...state,
        products: state.products.map((p) =>
          p.public_key === public_key ? { ...p, [field]: value } : p
        ),
      };
    }

    case "remove-product":
      return {
        ...state,
        products: state.products.filter(
          (p) => p.public_key !== action.payload.public_key
        ),
      };

    case "set-product-data":
      return {
        ...state,
        products: state.products.map((p) =>
          p.public_key === action.payload.public_key
            ? { ...p, ...action.payload.classifyProduct }
            : p
        ),
      };

    case "set-edit-data":
      return {
        ...state,
        products: state.products.map((p) =>
          p.public_key === action.payload.public_key
            ? { ...p, edit: !p.edit }
            : p
        ),
      };

    case "set-product-classify-data":
      return {
        ...state,
        products: action.payload.products,
      };

    case "clear-all":
      return { ...ClassifyInitialState };

    case "update-entry-financials":
      return {
        ...state,
        entrySelected: {
          ...state.entrySelected,
          ...action.payload,
        },
      };

    // Typo corregido de 'change-damaage' a 'change-damage'
    case "change-damage": {
      const target = action.payload.e.target as HTMLInputElement;
      const { name, checked } = target;
      const public_key = action.payload.productId;
      return {
        ...state,
        products: state.products.map((p) =>
          p.public_key === public_key
            ? {
                ...p,
                [name]: checked,
              }
            : p
        ),
      };
    }

    default:
      return state;
  }
};