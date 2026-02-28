import type { ChangeEvent } from "react";
import type { Clients, Entries, Supplier } from "../types/collections";
import { v4 as uuidv4 } from "uuid";

// 1. Tipado Estricto: Omitimos los datos del servidor y sobrescribimos los relacionales/archivos
export type EntryForm = Omit<
  Entries,
  | "id"
  | "created"
  | "updated"
  | "is_disabled"
  | "is_classify"
  | "is_reviewed"
  | "id_company"
  | "id_status"
  | "id_supplier"
  | "id_client"
  | "file"
> & {
  id_supplier: Supplier | string | null;
  id_client: Clients | string | null;
  file: (File | string)[]; // Normalizado a 'file' en lugar de 'files'
};

export type EntrysActions =
  | { type: "set-entry"; payload: { entry: Entries } }
  | { type: "change-box"; payload: { entry: Entries; status: boolean } }
  | { type: "change-autocomplete-entry"; payload: { field: keyof EntryForm; value: any } }
  | { type: "add-files"; payload: { files: FileList | File[] } }
  | { type: "delete-file"; payload: { fileName: string } }
  | { type: "change-textfield"; payload: { e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> } }
  | { type: "clear-state" }
  | { type: "edit-entry"; payload: { suppliers: Supplier[]; clients: Clients[] } }
  | { type: "clear-form" };

export type EntryState = {
  entryList: Entries[];
  entryForm: EntryForm;
};

// 2. Estado Inicial Normalizado
export const EntryInitialState: EntryState = {
  entryList: [],
  entryForm: {
    public_key: uuidv4(),
    idempotency_key: uuidv4(), // NUEVO: Escudo anti-concurrencia y peticiones dobles
    id_author: "",             // Reemplaza a id_coordinator
    id_load: "",
    id_tax: "",                // Reemplaza a tax_id
    invoice_number: "",
    id_supplier: null,
    id_client: null,
    subtotal: 0,
    packing_price: 0,
    other_price: 0,
    total: 0,
    total_limbs: 0,
    net_weight_total: 0,
    file: [],                  // Reemplaza a files
  },
};

// 3. El Reducer
export const EntryReducer = (
  state: EntryState = EntryInitialState,
  action: EntrysActions
): EntryState => {
  switch (action.type) {
    case "set-entry":
      return {
        ...state,
        entryList: [action.payload.entry],
      };

    case "change-box":
      if (action.payload.status) {
        return {
          ...state,
          entryList: [...state.entryList, action.payload.entry],
        };
      }
      return {
        ...state,
        entryList: state.entryList.filter((entry) => entry.id !== action.payload.entry.id),
      };

    case "change-autocomplete-entry":
      return {
        ...state,
        entryForm: {
          ...state.entryForm,
          [action.payload.field]: action.payload.value,
        },
      };

    case "change-textfield": {
      const target = action.payload.e.target as HTMLInputElement;
      const { id, value, type, checked } = target;

      return {
        ...state,
        entryForm: {
          ...state.entryForm,
          [id]: type === "checkbox" ? checked : type === "number" ? Number(value) : value,
        },
      };
    }

    case "add-files":
      return {
        ...state,
        entryForm: {
          ...state.entryForm,
          file: [
            ...state.entryForm.file,
            ...Array.from(action.payload.files),
          ],
        },
      };

    case "delete-file":
      return {
        ...state,
        entryForm: {
          ...state.entryForm,
          file: state.entryForm.file.filter((f) => {
            if (typeof f === "string") return f !== action.payload.fileName;
            return f.name !== action.payload.fileName;
          }),
        },
      };

    case "edit-entry": {
      const firstEntry = state.entryList[0];
      if (!firstEntry) return state;

      return {
        ...state,
        entryForm: {
          ...firstEntry,
          // Mantenemos el idempotency_key existente si lo estamos editando, 
          // o generamos uno si estamos creando una copia.
          id_supplier: action.payload.suppliers.find((sp) => sp.id === firstEntry.id_supplier) || null,
          id_client: action.payload.clients.find((cl) => cl.id === firstEntry.id_client) || null,
          file: firstEntry.file || [],
        },
      };
    }

    case "clear-state":
      return {
        ...EntryInitialState,
        entryForm: {
          ...EntryInitialState.entryForm,
          public_key: uuidv4(),
          idempotency_key: uuidv4(), // Generamos llave nueva al limpiar
        },
      };

    case "clear-form":
      return {
        ...state,
        entryForm: {
          ...EntryInitialState.entryForm,
          public_key: uuidv4(),
          idempotency_key: uuidv4(), // Generamos llave nueva al limpiar
        },
      };

    default:
      return state;
  }
};