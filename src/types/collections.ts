export interface BaseRecord {
    id:string;
    created: string;
    updated: string;
}

export interface User extends BaseRecord {
    email: string;
    emailVisibility: boolean;
    verified: boolean;
    name: string;
    avatar: string; // file url
    id_category_user: string; // relation → Category_user
    id_status: string;       // relation → Status
    id_company : string;
}

export interface CategoryUser extends BaseRecord {
    name: string;
    level: number;
}

export interface Entries extends BaseRecord {
    public_key: string;
    id_author: string;
    id_tax: string;
    invoice_number: string;
    id_supplier: string;
    file: any; 
    is_disabled: boolean;
    id_status: string;
    id_client: string;
    subtotal: number;
    packing_price: number;
    other_price: number;
    total: number;
    total_limbs: number;
    net_weight_total: number;
    is_classify:boolean;
    is_reviewed:boolean;
    id_load:string;
    id_company: string;
    idempotency_key: string;
}

export interface Classification extends BaseRecord {
    public_key: string;
    id_product: string;
    tariff_fraction: string;
    lumps: number;
    field: number;
    item: string;
    comments: string;
    origin_country: string;
    origin_seller: string;
    quantity:number;
    net_weight:number;
    partys:number;
    unit_type:string;
    unit_weight:string;
    deprected:boolean;
    id_company: string;
};

export interface Product extends BaseRecord {
    public_key: string;
    name: string;
    alias: string;
    code: string;
    part_number: string;
    model: string;
    brand: string;
    serial_number: string;
    id_measurement: string; // relation → Measurements
    weight: number;
    id_supplier: string;    // relation → Supplier
    unit_price: number;
    description: string;
    traduction: string;
    files: string[];        // file array
    id_status: string;      // relation → Status
    is_deleted: boolean;
    is_reviewed: boolean;
    is_classify: boolean;
    id_company: string;
    product_group_id: string;
    version: number;
    is_active: boolean;
}

export interface Supplier extends BaseRecord {
    public_key: string;
    name: string;
    rfc: string;
    vin: string;
    address: string;
    phone_number: string;
    email: string;
    alias: string;
    postal_code: string;
    id_status: string; // relation → Status
    is_deleted: boolean;
    id_company: string;
}

export interface Status extends BaseRecord {
    name: string;
    code: string;
    color: string;
    description: string;
}

export interface Measurement extends BaseRecord {
    public_key: string;
    name: string;
    alias: string;
}

export interface Units extends BaseRecord {
    public_key: string;
    name: string;
    alias: string;
}

export interface Clients extends BaseRecord {
    image: any;
    name: string;
    alias: string;
    field: string;
    rfc: string;
    is_deleted: boolean;
    id_status: string;
    address: string;
    postal_code: number;
    email: string;
    geo_address: {
        lon: number
        lat: number
    },
    id_company: string;
}

export interface Entry_products extends BaseRecord {
    id_entry:string;
    id_product:string;
    is_damage:boolean;
    is_outrank:boolean;
    is_shortage:boolean;
    lote: string;
    batch: string;
    unit_price: number;
    id_company: string;
}

// No recuerdo de que es esto, pero si esta aqui, se ocupa
export type Exchange = {
    id: string;
    name?: string;
    value?: number;
    public_key?: string;
    created: string;
    updated: string;
}