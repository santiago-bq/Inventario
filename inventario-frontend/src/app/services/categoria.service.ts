import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CategoriaService {

  private categorias: string[] = [
    'Cívica'
  ];

  obtenerCategorias(): string[] {
    return this.categorias;
  }

  agregarCategoria(categoria: string): void {

    const categoriaLimpia = categoria.trim();

    if (!categoriaLimpia) {
      return;
    }

    const existe = this.categorias.some(
      c => c.toLowerCase() === categoriaLimpia.toLowerCase()
    );

    if (!existe) {
      this.categorias.push(categoriaLimpia);
    }
  }
}