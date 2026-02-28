import React, { useState, createContext, useContext, type Dispatch, useReducer, type SetStateAction } from "react";
import { ProductInitialState, ProductReducer, type ProductsActions, type ProductState } from "../reducers/product-reducer";
import { EntryInitialState, EntryReducer, type EntrysActions, type EntryState } from "../reducers/entry-reducer";
import { ClassifyInitialState, type ClassifyActions, ClassifyReducer, type ClassifyState } from "../reducers/classify-reducer";
import { ClientsInitialState, ClientsReducer, type ClientsActions, type ClientsState } from "../reducers/clients-reducer";
import { SupplierInitialState, SupplierReducer, type SupplierActions, type SupplierState } from "../reducers/suppliers-reducer";

// 1. Corrección tipográfica a "Props"
type ClassifyContextProps = {
    selectedWindow: number;
    setSelectedWindow: Dispatch<SetStateAction<number>>;
    productState: ProductState;
    productDispatch: Dispatch<ProductsActions>;
    entryState: EntryState;
    entryDispatch: Dispatch<EntrysActions>;
    classifyState: ClassifyState;
    classifyDispatch: Dispatch<ClassifyActions>;
    clientsState: ClientsState;
    clientsDispatch: Dispatch<ClientsActions>;
    suppliersState: SupplierState;
    suppliersDispatch: Dispatch<SupplierActions>;
    role: string;
    setRole: Dispatch<SetStateAction<string>>;
    typeCheck: string;
    setTypeCheck: Dispatch<SetStateAction<string>>;
};

// 2. Inicialización segura como null en lugar de {} as ...
export const ClassifyContext = createContext<ClassifyContextProps | null>(null);

type ClassifyContextProvidersProps = {
    children: React.ReactNode;
};

export const ClassifyProvider = ({ children }: ClassifyContextProvidersProps) => {
    // UI State
    const [selectedWindow, setSelectedWindow] = useState(0);
    const [role, setRole] = useState("");
    const [typeCheck, setTypeCheck] = useState("");

    // Data State (Reducers)
    const [productState, productDispatch] = useReducer(ProductReducer, ProductInitialState);
    const [entryState, entryDispatch] = useReducer(EntryReducer, EntryInitialState);
    const [classifyState, classifyDispatch] = useReducer(ClassifyReducer, ClassifyInitialState);
    const [clientsState, clientsDispatch] = useReducer(ClientsReducer, ClientsInitialState);
    const [suppliersState, suppliersDispatch] = useReducer(SupplierReducer, SupplierInitialState);

    return (
        <ClassifyContext.Provider
            value={{
                selectedWindow, setSelectedWindow,
                productState, productDispatch,
                entryState, entryDispatch,
                classifyState, classifyDispatch,
                clientsState, clientsDispatch,
                suppliersState, suppliersDispatch,
                role, setRole,
                typeCheck, setTypeCheck
            }}
        >
            {children}
        </ClassifyContext.Provider>
    );
};

// 3. Custom Hook OBLIGATORIO para consumir el contexto de forma segura
export const useClassify = () => {
    const context = useContext(ClassifyContext);
    if (!context) {
        throw new Error("useClassify debe ser usado dentro de un ClassifyProvider");
    }
    return context;
};