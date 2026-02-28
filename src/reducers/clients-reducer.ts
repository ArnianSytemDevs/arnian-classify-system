import type { ChangeEvent } from "react";
import type { SelectChangeEvent } from "@mui/material";
import { v4 as uuidv4 } from "uuid";
// Usamos tu tipo exportado desde ../types/collections
import type { Clients } from "../types/collections";

/* =======================================================
    🔹 Tipado estricto del Formulario
======================================================= */
export type ClientsForm = Omit<
  Clients,
  | "id"
  | "created"
  | "updated"
  | "is_deleted"
  | "id_company"
  | "id_status"
  | "geo_address"
  | "image"
> & {
  public_key: string;       // <-- ¡AQUÍ LO AGREGAMOS!
  id_status: string | null;
  image: (File | string)[]; 
};

/* =======================================================
    🔹 Tipos de acción
======================================================= */
export type ClientsActions =
  | { type: "set-client"; payload: { client: Partial<ClientsForm> } } // Removido 'any'
  | { type: "change-select"; payload: { e: SelectChangeEvent } }
  | { type: "change-textfield"; payload: { e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> } }
  | { type: "add-files"; payload: { image: FileList | File[] } } // Removido 'any'
  | { type: "delete-file"; payload: { file: string } }
  | { type: "clear-state" }
  | { type: "clear-form" }
  | { type: "change-box"; payload: { client: Clients; status: boolean } }
  | { type: "edit-client" };

/* =======================================================
    🔹 Estado base
======================================================= */
export type ClientsState = {
  clientList: Clients[];
  clientForm: ClientsForm;
};

export const ClientsInitialState: ClientsState = {
  clientList: [],
  clientForm: {
    public_key: uuidv4(),
    name: "",
    alias: "",
    field: "",
    rfc: "",
    id_status: null,
    address: "",
    postal_code: 0,
    email: "",
    image: [],
  },
};

/* =======================================================
    🔹 Reducer principal
======================================================= */
export const ClientsReducer = (
  state: ClientsState = ClientsInitialState,
  action: ClientsActions
): ClientsState => {
  switch (action.type) {
    /* ======================
        SET CLIENT
    ====================== */
    case "set-client":
      return {
        ...state,
        clientForm: {
          ...state.clientForm,
          ...action.payload.client,
          // Mantenemos el public_key del payload, o dejamos el existente
          public_key: action.payload.client?.public_key || state.clientForm.public_key,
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
        clientForm: {
          ...state.clientForm,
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
        clientForm: {
          ...state.clientForm,
          [name]: value,
        },
      };
    }

    /* ======================
        ADD FILES
    ====================== */
    case "add-files":
      return {
        ...state,
        clientForm: {
          ...state.clientForm,
          image: [
            ...state.clientForm.image,
            ...Array.from(action.payload.image),
          ],
        },
      };

    /* ======================
        DELETE FILE (File o string)
    ====================== */
    case "delete-file":
      return {
        ...state,
        clientForm: {
          ...state.clientForm,
          image: state.clientForm.image.filter((file) => {
            if (typeof file === "string") return file !== action.payload.file;
            return file.name !== action.payload.file;
          }),
        },
      };

    /* ======================
        CHANGE BOX
    ====================== */
    case "change-box":
      if (action.payload.status) {
        const exists = state.clientList.some(
          (c) => c.id === action.payload.client.id
        );
        if (exists) return state;
        return {
          ...state,
          clientList: [...state.clientList, action.payload.client],
        };
      }
      return {
        ...state,
        clientList: state.clientList.filter(
          (c) => c.id !== action.payload.client.id
        ),
      };

    /* ======================
        EDIT CLIENT
    ====================== */
    /* ======================
        EDIT CLIENT
    ====================== */
    case "edit-client": {
      const firstClient = state.clientList[0];
      if (!firstClient) return state;

      return {
        ...state,
        clientForm: {
          // 1. Inyectamos el public_key local que TypeScript exige
          public_key: state.clientForm.public_key,
          
          // 2. Mapeamos los campos que vienen de la base de datos
          name: firstClient.name,
          alias: firstClient.alias,
          field: firstClient.field,
          rfc: firstClient.rfc,
          address: firstClient.address,
          postal_code: firstClient.postal_code,
          email: firstClient.email,
          id_status: firstClient.id_status,
          
          // 3. Mantenemos tu excelente validación de imágenes
          image: Array.isArray(firstClient.image)
            ? firstClient.image
            : firstClient.image
            ? [firstClient.image]
            : [],
        },
      };
    }

    /* ======================
        CLEAR STATE / FORM
    ====================== */
    case "clear-state":
      return {
        ...ClientsInitialState,
        clientForm: {
          ...ClientsInitialState.clientForm,
          public_key: uuidv4(),
        },
      };

    case "clear-form":
      return {
        ...state,
        clientForm: {
          ...ClientsInitialState.clientForm,
          public_key: uuidv4(),
        },
      };

    default:
      return state;
  }
};