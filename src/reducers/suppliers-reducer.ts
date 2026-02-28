import type { ChangeEvent } from "react";
import type { SelectChangeEvent } from "@mui/material";
import { v4 as uuidv4 } from "uuid";
import type { Supplier } from "../types/collections";

/* =======================================================
    🔹 Tipado Estricto del Formulario
======================================================= */
export type SupplierForm = Omit<
  Supplier,
  | "id"
  | "created"
  | "updated"
  | "is_deleted"
  | "id_company"
  | "id_status"
> & {
  public_key: string;
  id_status: string | null;
};

/* =======================================================
    🔹 Tipos de acción
======================================================= */
export type SupplierActions =
  | { type: "set-supplier"; payload: { supplier: Partial<SupplierForm> } }
  | { type: "change-select"; payload: { e: SelectChangeEvent } }
  | { type: "change-textfield"; payload: { e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> } }
  | { type: "clear-state" }
  | { type: "clear-form" }
  | { type: "change-box"; payload: { supplier: Supplier; status: boolean } }
  | { type: "edit-supplier" };

/* =======================================================
    🔹 Estado
======================================================= */
export type SupplierState = {
  supplierList: Supplier[];
  supplierForm: SupplierForm;
};

/* =======================================================
    🔹 Estado inicial
======================================================= */
export const SupplierInitialState: SupplierState = {
  supplierList: [],
  supplierForm: {
    public_key: uuidv4(),
    name: "",
    rfc: "",
    vin: "",
    address: "",
    phone_number: "",
    email: "",
    alias: "",
    postal_code: "",
    id_status: null,
  },
};

/* =======================================================
    🔹 Reducer principal
======================================================= */
export const SupplierReducer = (
  state: SupplierState = SupplierInitialState,
  action: SupplierActions
): SupplierState => {
  switch (action.type) {
    /* ======================
        SET SUPPLIER
    ====================== */
    case "set-supplier":
      return {
        ...state,
        supplierForm: {
          ...state.supplierForm,
          ...action.payload.supplier,
          public_key: action.payload.supplier?.public_key || state.supplierForm.public_key,
        },
      };

    /* ======================
        CHANGE TEXT FIELD
    ====================== */
    case "change-textfield": {
      const target = action.payload.e.target as HTMLInputElement;
      const { id, value, type, checked } = target;

      const val =
        type === "checkbox" ? checked :
        type === "number" ? Number(value || 0) :
        value;

      return {
        ...state,
        supplierForm: {
          ...state.supplierForm,
          [id]: val,
        },
      };
    }

    /* ======================
        CHANGE SELECT
    ====================== */
    case "change-select": {
      const { name, value } = action.payload.e.target;
      return {
        ...state,
        supplierForm: {
          ...state.supplierForm,
          [name]: value,
        },
      };
    }

    /* ======================
        CHANGE BOX
    ====================== */
    case "change-box":
      if (action.payload.status) {
        const exists = state.supplierList.some((s) => s.id === action.payload.supplier.id);
        if (exists) return state;
        return {
          ...state,
          supplierList: [...state.supplierList, action.payload.supplier],
        };
      }
      return {
        ...state,
        supplierList: state.supplierList.filter(
          (s) => s.id !== action.payload.supplier.id
        ),
      };

    /* ======================
        EDIT SUPPLIER
    ====================== */
    case "edit-supplier": {
      const firstSupplier = state.supplierList[0];
      if (!firstSupplier) return state;

      return {
        ...state,
        supplierForm: {
          // Mapeo explícito para evitar arrastrar IDs o campos omitidos
          public_key: state.supplierForm.public_key,
          name: firstSupplier.name,
          rfc: firstSupplier.rfc,
          vin: firstSupplier.vin,
          address: firstSupplier.address,
          phone_number: firstSupplier.phone_number,
          email: firstSupplier.email,
          alias: firstSupplier.alias,
          postal_code: firstSupplier.postal_code,
          id_status: firstSupplier.id_status || null,
        },
      };
    }

    /* ======================
        CLEAR STATE / FORM
    ====================== */
    case "clear-state":
      return {
        ...SupplierInitialState,
        supplierForm: {
          ...SupplierInitialState.supplierForm,
          public_key: uuidv4(),
        },
      };

    case "clear-form":
      return {
        ...state,
        supplierForm: {
          ...SupplierInitialState.supplierForm,
          public_key: uuidv4(),
        },
      };

    default:
      return state;
  }
};