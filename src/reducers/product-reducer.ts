import type { Measurement, Product, Supplier } from "../types/collections";
import type { SelectChangeEvent } from "@mui/material";
import type { ChangeEvent } from "react";
import { v4 as uuidv4 } from "uuid";

// 1. Tipamos estrictamente el formulario.
// Usamos Omit para no pedir campos generados por DB como id, created, etc.
// Agregamos los nuevos campos vitales para el versionado.
export type ProductForm = Omit<
    Product, 
    | 'id' 
    | 'created' 
    | 'updated' 
    | 'is_deleted' 
    | 'is_reviewed' 
    | 'is_classify' 
    | 'id_company' 
    | 'id_status'
    | 'files'         // Ignoramos el original
    | 'id_supplier'   // Ignoramos el original
> & {
    color?: string;
    id_supplier: Supplier | string | null; // Lo sobrescribimos
    files: (File | string)[];              // Lo sobrescribimos
};

export type ProductsActions =
    | { type: "set-product"; payload: { product: ProductForm } }
    | { type: "change-autocomplete-entry"; payload: { field: keyof ProductForm; value: any } }
    | { type: "change-select"; payload: { e: SelectChangeEvent } }
    | { type: "change-textfield"; payload: { e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> } }
    | { type: "add-files"; payload: { files: FileList | File[] } }
    | { type: "delete-file"; payload: { fileName: string } }
    | { type: "clear-state" }
    | { type: "clear-form" }
    | { type: "change-box"; payload: { product: Product; status: boolean } }
    | { type: "edit-product"; payload: { suppliers: Supplier[]; measurements: Measurement[] } }
    // NUEVA ACCIÓN: Para cargar datos al editar, generando nueva versión
    | { type: "prepare-new-version"; payload: { productToEdit: Product } };

export type ProductState = {
    productList: Product[]; // Los seleccionados en la UI
    productForm: ProductForm;
};

export const ProductInitialState: ProductState = {
    productList: [],
    productForm: {
        public_key: uuidv4(),
        product_group_id: uuidv4(), // NUEVO: Se crea un grupo nuevo por defecto
        version: 1,                 // NUEVO: Por defecto es versión 1
        is_active: true,            // NUEVO: Al crearse, es la vigente
        name: "",
        alias: "",
        code: "",
        part_number: "",
        description: "",
        traduction: "",
        model: "",
        brand: "",
        serial_number: "",
        id_measurement: "",
        unit_price: 0,
        color: "",
        weight: 0,
        id_supplier: "",
        files: [],
    },
};

export const ProductReducer = (
  state: ProductState = ProductInitialState,
  action: ProductsActions
): ProductState => {
  switch (action.type) {
    case "set-product":
      return { ...state, productForm: action.payload.product };

    case "change-autocomplete-entry":
      return {
        ...state,
        productForm: {
          ...state.productForm,
          [action.payload.field]: action.payload.value,
        },
      };

    case "change-select":
      return {
        ...state,
        productForm: {
          ...state.productForm,
          [action.payload.e.target.name]: action.payload.e.target.value,
        },
      };

    case "change-textfield": {
      const target = action.payload.e.target as HTMLInputElement;
      const { id, value, type, checked } = target;
      return {
        ...state,
        productForm: {
          ...state.productForm,
          [id]: type === "checkbox" ? checked : type === "number" ? Number(value) : value,
        },
      };
    }

    case "add-files":
      return {
        ...state,
        productForm: {
          ...state.productForm,
          files: [...state.productForm.files, ...Array.from(action.payload.files)],
        },
      };

    case "delete-file":
      return {
        ...state,
        productForm: {
          ...state.productForm,
          files: state.productForm.files.filter((file) => {
            // Manejamos si es File (nueva carga) o string (URL de PocketBase existente)
            if (typeof file === 'string') return file !== action.payload.fileName;
            return file.name !== action.payload.fileName;
          }),
        },
      };

    case "clear-state":
      // Importante generar nuevos UUIDs al limpiar para evitar colisiones
      return {
        ...ProductInitialState,
        productForm: {
          ...ProductInitialState.productForm,
          public_key: uuidv4(),
          product_group_id: uuidv4(),
        },
      };

    case "clear-form":
      return {
        ...state,
        productForm: {
          ...ProductInitialState.productForm,
          public_key: uuidv4(),
          product_group_id: uuidv4(),
        },
      };

    case "change-box":
      if (action.payload.status) {
        return {
          ...state,
          productList: [...state.productList, action.payload.product],
        };
      }
      return {
        ...state,
        productList: state.productList.filter((prod) => prod.id !== action.payload.product.id),
      };

    case "edit-product": {
      const firstProduct = state.productList[0];
      if (!firstProduct) return state;

      return {
        ...state,
        productForm: {
          ...firstProduct, // Trae todos los datos
          id_measurement: action.payload.measurements.find((ms) => ms.id === firstProduct.id_measurement)?.id || "",
          id_supplier: action.payload.suppliers.find((st) => st.id === firstProduct.id_supplier) || null,
        },
      };
    }

    // NUEVA ACCIÓN VITAL: Prepara el formulario para guardar una nueva versión
    case "prepare-new-version": {
      const { productToEdit } = action.payload;
      return {
        ...state,
        productForm: {
          ...productToEdit,
          // Conservamos el grupo
          product_group_id: productToEdit.product_group_id,
          // Aumentamos la versión
          version: productToEdit.version + 1,
          // La nueva versión será la activa
          is_active: true,
          // Generamos un nuevo public_key
          public_key: uuidv4(),
          // Limpiamos los IDs de PocketBase para forzar la creación de un nuevo registro
          // (Al mandar a guardar, no debes enviar el 'id' viejo)
        } as unknown as ProductForm,
      };
    }

    default:
      return state;
  }
};