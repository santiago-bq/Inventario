export interface Producto {
  id?: number;
  numeroInventario: string;
  serial: string;
  tipo: string;
  marca: string;
  estado: string;
  cable: string;
  categoria: string;
  observacion?: string;
}

export interface PageProducto {
  content: Producto[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  numberOfElements?: number;
  first?: boolean;
  last?: boolean;
  empty?: boolean;
}
